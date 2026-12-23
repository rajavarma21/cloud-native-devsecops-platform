
const express = require('express');
const k8s = require('@kubernetes/client-node');

const router = express.Router();

let clients = null;
let initializationError = null;

function getClients() {
  if (clients) return clients;

  try {
    const kc = new k8s.KubeConfig();
    kc.loadFromDefault();

    clients = {
      core: kc.makeApiClient(k8s.CoreV1Api),
      apps: kc.makeApiClient(k8s.AppsV1Api),
    };

    initializationError = null;
    return clients;
  } catch (error) {
    initializationError = error.message;
    return null;
  }
}

function handleError(res, error) {
  const message = error?.message || 'Kubernetes API unavailable';

  console.error('Kubernetes API error:', message);

  return res.status(503).json({
    status: 'unavailable',
    error: 'Unable to retrieve Kubernetes resources',
    details: message,
  });
}

function metadata(item) {
  return {
    name: item.metadata?.name || 'unknown',
    namespace: item.metadata?.namespace || 'cluster',
    createdAt: item.metadata?.creationTimestamp || null,
    labels: item.metadata?.labels || {},
  };
}

router.get('/status', async (_req, res) => {
  const api = getClients();

  if (!api) {
    return res.status(503).json({
      status: 'unavailable',
      message: 'No Kubernetes cluster configuration available',
      details: initializationError,
    });
  }

  try {
    await api.core.listNamespace();

    return res.json({
      status: 'connected',
      message: 'Kubernetes API is reachable',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/nodes', async (_req, res) => {
  const api = getClients();
  if (!api) return handleError(res, new Error(initializationError));

  try {
    const result = await api.core.listNode();

    const nodes = result.items.map((item) => ({
      ...metadata(item),
      status: item.status?.conditions?.find(
        (condition) => condition.type === 'Ready'
      )?.status === 'True' ? 'Ready' : 'NotReady',
      roles: Object.keys(item.metadata?.labels || {})
        .filter((key) => key.startsWith('node-role.kubernetes.io/'))
        .map((key) => key.split('/')[1]),
      version: item.status?.nodeInfo?.kubeletVersion || null,
      architecture: item.status?.nodeInfo?.architecture || null,
      os: item.status?.nodeInfo?.operatingSystem || null,
      capacity: item.status?.capacity || {},
      allocatable: item.status?.allocatable || {},
      addresses: item.status?.addresses || [],
    }));

    return res.json({ count: nodes.length, items: nodes });
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/pods', async (_req, res) => {
  const api = getClients();
  if (!api) return handleError(res, new Error(initializationError));

  try {
    const result = await api.core.listPodForAllNamespaces();

    const pods = result.items.map((item) => ({
      ...metadata(item),
      phase: item.status?.phase || 'Unknown',
      node: item.spec?.nodeName || null,
      podIP: item.status?.podIP || null,
      restartCount: (item.status?.containerStatuses || [])
        .reduce((total, container) => total + container.restartCount, 0),
      containers: (item.spec?.containers || []).map((container) => ({
        name: container.name,
        image: container.image,
      })),
      readyContainers: (item.status?.containerStatuses || [])
        .filter((container) => container.ready).length,
      totalContainers: (item.spec?.containers || []).length,
    }));

    return res.json({ count: pods.length, items: pods });
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/deployments', async (_req, res) => {
  const api = getClients();
  if (!api) return handleError(res, new Error(initializationError));

  try {
    const result = await api.apps.listDeploymentForAllNamespaces();

    const deployments = result.items.map((item) => ({
      ...metadata(item),
      desired: item.spec?.replicas || 0,
      ready: item.status?.readyReplicas || 0,
      available: item.status?.availableReplicas || 0,
      updated: item.status?.updatedReplicas || 0,
      images: (item.spec?.template?.spec?.containers || [])
        .map((container) => container.image),
    }));

    return res.json({
      count: deployments.length,
      items: deployments,
    });
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/services', async (_req, res) => {
  const api = getClients();
  if (!api) return handleError(res, new Error(initializationError));

  try {
    const result = await api.core.listServiceForAllNamespaces();

    const services = result.items.map((item) => ({
      ...metadata(item),
      type: item.spec?.type || 'Unknown',
      clusterIP: item.spec?.clusterIP || null,
      ports: item.spec?.ports || [],
      selector: item.spec?.selector || {},
    }));

    return res.json({ count: services.length, items: services });
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/namespaces', async (_req, res) => {
  const api = getClients();
  if (!api) return handleError(res, new Error(initializationError));

  try {
    const result = await api.core.listNamespace();

    const namespaces = result.items.map((item) => ({
      ...metadata(item),
      status: item.status?.phase || 'Unknown',
    }));

    return res.json({
      count: namespaces.length,
      items: namespaces,
    });
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/overview', async (_req, res) => {
  const api = getClients();
  if (!api) return handleError(res, new Error(initializationError));

  try {
    const [nodeResult, podResult, deploymentResult, serviceResult, namespaceResult] =
      await Promise.all([
        api.core.listNode(),
        api.core.listPodForAllNamespaces(),
        api.apps.listDeploymentForAllNamespaces(),
        api.core.listServiceForAllNamespaces(),
        api.core.listNamespace(),
      ]);

    const pods = podResult.items;

    return res.json({
      status: 'connected',
      summary: {
        nodes: nodeResult.items.length,
        readyNodes: nodeResult.items.filter((node) =>
          node.status?.conditions?.some(
            (condition) =>
              condition.type === 'Ready' && condition.status === 'True'
          )
        ).length,
        pods: pods.length,
        runningPods: pods.filter(
          (pod) => pod.status?.phase === 'Running'
        ).length,
        pendingPods: pods.filter(
          (pod) => pod.status?.phase === 'Pending'
        ).length,
        failedPods: pods.filter(
          (pod) => pod.status?.phase === 'Failed'
        ).length,
        deployments: deploymentResult.items.length,
        services: serviceResult.items.length,
        namespaces: namespaceResult.items.length,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return handleError(res, error);
  }
});

module.exports = router;
