# CloudForge — Cloud-Native DevSecOps Platform

A cloud-native DevSecOps portfolio project demonstrating containerized application development, continuous integration, security scanning, infrastructure monitoring, and cloud deployment architecture.

**Project:** CloudForge
**Repository:** [cloud-native-devsecops-platform](https://github.com/rajavarma21/cloud-native-devsecops-platform)
**Status:** CloudForge includes a containerized application, AWS infrastructure defined with Terraform, Amazon ECR, and an Amazon EKS deployment. Jenkins Build #20 completed successfully, including backend tests, frontend validation, dependency audits, Docker image builds, Trivy security scans, ECR image publishing and automated EKS deployment. Backend and frontend rollouts were successful, and the deployed workloads were verified healthy.
---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [AWS Deployment](#aws-deployment)
4. [AWS Infrastructure with Terraform](#aws-infrastructure-with-terraform)
5. [Technology Stack](#technology-stack)
6. [Key Features](#key-features)
7. [Screenshots and Evidence](#screenshots-and-evidence)
8. [Amazon EKS Deployment](#amazon-eks-deployment)
9. [Prerequisites](#prerequisites)
10. [Local Setup](#local-setup)
11. [Application Endpoints](#application-endpoints)
12. [Monitoring and Observability](#monitoring-and-observability)
13. [Jenkins CI Pipeline](#jenkins-ci-pipeline)
14. [DevSecOps and Security](#devsecops-and-security)
15. [Repository Structure](#repository-structure)
16. [End-to-End Validation](#end-to-end-validation)
17. [Troubleshooting](#troubleshooting)
18. [Future Enhancements](#future-enhancements)
19. [Skills Demonstrated](#skills-demonstrated)
20. [Author](#author)

---

## Project Overview

CloudForge is a cloud-native DevSecOps platform designed to demonstrate how modern applications can be developed, containerized, tested, secured, monitored and prepared for cloud deployment.

The application consists of:

- React frontend for the application dashboard.
- Node.js and Express backend API.
- Redis for application data and counter management.
- Docker and Docker Compose for container orchestration.
- Jenkins for continuous integration (CI).
- npm audit for dependency vulnerability analysis.
- Trivy for container image security scanning.
- Prometheus for metrics collection.
- Grafana for monitoring dashboards.

The project follows DevSecOps principles by incorporating automated testing, security validation and observability into the application lifecycle.

**Current implementation:**

- Local development using Docker Compose.
- AWS EC2 deployment using Docker Compose.
- Amazon ECR repository for container image storage.
- Jenkins CI pipeline with backend tests, frontend lint/build, dependency audits, Docker image builds and Trivy security scans.
- Terraform-managed AWS networking, IAM, ECR and EKS configuration.
- Amazon EKS workloads for the frontend, backend and Redis.
- Prometheus metrics collection and Grafana dashboards, including EKS backend monitoring.
- Backend readiness and Redis connectivity verification.

**Deployment scope:** Jenkins performs continuous integration, application validation, Docker image builds, vulnerability scanning, publishing of commit-tagged images to Amazon ECR, and deployment to Amazon EKS. Build #20 successfully completed this workflow. The pipeline verifies backend and frontend deployment rollouts.

---

## Architecture

### Application and monitoring architecture

```mermaid
flowchart TB
    User[User / Browser]

    subgraph Application["Docker Compose Application"]
        Frontend[React Frontend]
        Backend[Node.js / Express Backend]
        Redis[(Redis)]

        Frontend --> Backend
        Backend --> Redis
    end

    subgraph Monitoring["Monitoring and Observability"]
        Prometheus[Prometheus]
        Grafana[Grafana Dashboard]

        Backend -->|/metrics| Prometheus
        Prometheus --> Grafana
    end

    User --> Frontend

    subgraph CICD["CI/CD and DevSecOps"]
        GitHub[GitHub Repository]
        Jenkins[Jenkins Pipeline]
        Tests[Backend Tests]
        Audit[npm Audit]
        Build[Docker Image Build]
        Trivy[Trivy Image Scan]
        Reports[JUnit and Security Reports]
        ECR[Amazon ECR]
        EKS[Amazon EKS]

        GitHub --> Jenkins
        Jenkins --> Tests
        Tests --> Audit
        Audit --> Build
        Build --> Trivy
        Trivy --> Reports
        Trivy --> ECR
        ECR --> EKS
    end
```

### Application flow

1. Users access the React frontend.
2. The frontend communicates with the Express backend.
3. The backend uses Redis for counter operations.
4. Backend health and readiness endpoints provide service checks.
5. Prometheus scrapes backend metrics through `/metrics`.
6. Grafana uses Prometheus as its metrics datasource.

### CI workflow

1. Developer pushes source code to GitHub.
2. Jenkins checks out the repository.
3. Docker Compose configuration is validated.
4. Backend tests execute.
5. npm audit checks dependencies.
6. Docker images are built.
7. Trivy scans container images.
8. JUnit and Trivy reports are published or archived.
9. Successful image builds are tagged with the Git commit and pushed to Amazon ECR.
10. Jenkins updates the backend and frontend deployments in Amazon EKS and verifies rollout completion.

---

## AWS Deployment

CloudForge is deployed on an Amazon EC2 instance in the AWS Sydney region (`ap-southeast-2`).

### Deployed architecture

```mermaid
flowchart TB
    User[User Browser] -->|HTTP :8080| EC2

    subgraph AWS["AWS - ap-southeast-2"]
        EC2["EC2 Instance - Amazon Linux 2023"]

        ECR["Amazon ECR - cloudforge-dev"]
        CloudWatchAgent["CloudWatch Agent on EC2"]
        CloudWatchLogs["Amazon CloudWatch Logs"]
        CloudWatchMetrics["Amazon CloudWatch Metrics"]
        SNS["Amazon SNS - Email Alerts"]
        subgraph Docker["Docker Compose on EC2"]
            Frontend["React Frontend - Nginx"]
            Backend["Node.js / Express API"]
            Redis[("Redis")]
            Prometheus["Prometheus"]
            Grafana["Grafana"]
            Jenkins["Jenkins CI"]
        end

        ECR -. "Container image storage" .-> Docker
        Frontend --> Backend
        Backend --> Redis
        Backend -->|"/metrics"| Prometheus
        Prometheus --> Grafana

        Backend -. "Docker JSON logs" .-> CloudWatchAgent
        CloudWatchAgent -->|Backend logs| CloudWatchLogs
        CloudWatchAgent -->|Memory and disk metrics| CloudWatchMetrics
        EC2 -. "CPUUtilization" .-> CloudWatchMetrics
        CloudWatchMetrics -->|Alarm notifications| SNS
     end


    User -->|SSH tunnel for private access| Jenkins

```
## AWS Infrastructure with Terraform

CloudForge uses Terraform to define and manage its AWS infrastructure. The Terraform configuration is organized into reusable modules under `terraform/modules/` and a development environment under `terraform/environments/dev/`.

### 1. Terraform repository structure

```text
terraform/
├── environments/
│   └── dev/
│       ├── main.tf
│       ├── outputs.tf
│       ├── variables.tf
│       ├── terraform.tfvars.example
│       └── .terraform.lock.hcl
└── modules/
    ├── network/
    ├── ecr/
    ├── iam/
    └── eks/
```

### 2. AWS infrastructure components

| Component | Implementation |
|---|---|
| VPC | `10.0.0.0/16` |
| Public subnets | `10.0.1.0/24`, `10.0.2.0/24` |
| Private subnets | `10.0.11.0/24`, `10.0.12.0/24` |
| Availability Zones | `ap-southeast-2a`, `ap-southeast-2b` |
| Internet connectivity | Internet Gateway |
| Private subnet egress | Single NAT Gateway |
| S3 connectivity | VPC gateway endpoint |
| Container registry | Amazon ECR repository `cloudforge-dev` |
| IAM | Jenkins EC2 role and instance profile |
| Kubernetes | Amazon EKS cluster and managed node group |

The ECR repository uses immutable image tags, image scanning on push and AES256 encryption.

The EKS configuration uses Kubernetes version `1.37` and a managed On-Demand node group with an `m7i-flex.large` instance type. The configured node group capacity is one desired node, with a minimum of one and maximum of two.

### 3. Terraform prerequisites

Install and configure:

- Terraform `>= 1.6.0` and `< 2.0.0`.
- AWS CLI v2.
- An AWS account and authorized IAM principal.
- AWS credentials using your organization's approved authentication method.

The default AWS region in this project is:

```text
ap-southeast-2
```

Check the installed tools:

```bash
terraform version
aws --version
aws sts get-caller-identity
```

### 4. Configure development variables

Move to the development environment:

```bash
cd terraform/environments/dev
```

Create your local Terraform variable file:

```bash
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` and replace the example IAM principal ARN
with the ARN of your own trusted IAM administrator principal.

The `admin_principal_arn` variable is required by this configuration.

**Important: Review the EKS API endpoint allowlist before deployment.**

The current `main.tf` contains environment-specific public API
CIDR addresses in `cluster_endpoint_public_access_cidrs`.

Replace these addresses with your own trusted public IP addresses
or CIDR ranges. Do not reuse another person's IP allowlist.

Review the complete configuration before initializing Terraform.

Initialize the working directory:

```bash
terraform init
```

Check formatting:

```bash
terraform fmt -check -recursive
```

Validate the Terraform configuration:

```bash
terraform validate
```

Create a plan for review:

```bash
terraform plan -out=tfplan
```

Inspect the saved plan:

```bash
terraform show tfplan
```

Review all proposed resources, changes, replacements and deletions
before considering any infrastructure operation.

**Terraform state safety**

This repository uses local Terraform state unless a remote backend
is explicitly configured.

A fresh clone does not contain the state belonging to an existing
AWS environment. Do not run a plan or apply against an existing
environment without first restoring the correct state or following
an approved state import or migration procedure.

Never overwrite, delete or recreate existing infrastructure simply
because a fresh clone has no state file.

Do not execute `terraform apply` or `terraform destroy` without
reviewing the plan and obtaining the required approval.

After provisioning an approved environment, inspect available
Terraform outputs using:

```bash
terraform output
```

Keep `terraform.tfvars`, Terraform state files, plan files and
credentials private. Never commit them to GitHub.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Database / Cache | Redis |
| Containerization | Docker |
| Container orchestration | Docker Compose, Kubernetes, Amazon EKS |
| Continuous Integration | Jenkins |
| Source control | Git, GitHub |
| Dependency security | npm audit |
| Container security | Trivy |
| Metrics collection | Prometheus |
| Monitoring dashboards | Grafana |
| Infrastructure as Code | Terraform |
| Cloud platform | AWS |
| Compute | Amazon EC2 |
| Container registry | Amazon ECR |
| AWS identity | IAM instance role |
| AWS logging | Amazon CloudWatch Logs |
| AWS infrastructure metrics | CloudWatch Agent, Amazon CloudWatch |
| AWS alert notifications | Amazon SNS |
| Deployment | Docker Compose on EC2 |

---

## Key Features

### Application

- Containerized React frontend.
- Node.js and Express REST API.
- Redis-backed counter functionality.
- Backend health endpoint.
- Backend readiness endpoint with Redis connectivity validation.
- HTTP security headers through Helmet.
- Restricted frontend-origin CORS configuration.
- Non-root container runtime for the backend.

### Continuous Integration

- Jenkins automated pipeline.
- Docker Compose validation.
- Automated backend tests.
- npm dependency auditing.
- Frontend and backend Docker image builds.
- Trivy security scanning.
- JUnit test result publishing.
- Build artifact archiving.

### Monitoring

- Prometheus backend metrics endpoint.
- Default Node.js runtime metrics.
- HTTP request counter.
- HTTP request duration histogram.
- Prometheus scraping every 15 seconds.
- Grafana Prometheus datasource provisioning.
- Grafana dashboard provisioning.
- Persistent monitoring data volumes.
- AWS CloudWatch backend log collection.
- EC2 CPU, memory and disk monitoring.
- CloudWatch alarms with Amazon SNS email notifications.
---

## Screenshots and Evidence

Screenshots are included as practical evidence of the implementation. Each image should represent an actual result from the running project.

### Application and infrastructure

| Screenshot | Evidence |
|---|---|
| ![Project structure](docs/screenshots/01-project-structure.png) | Repository structure |
| ![CloudForge frontend](docs/screenshots/02-cloudforge-dashboard.png) | Application dashboard |
| ![Jenkins pipeline](docs/screenshots/03-jenkins-pipeline-success.png) | Successful Jenkins pipeline |
| ![Docker containers](docs/screenshots/04-docker-containers-running.png) | Running Docker containers |
| ![API health](docs/screenshots/05-api-health-check.png) | Backend health verification |

### DevSecOps and vulnerability scanning

| Screenshot | Evidence |
|---|---|
| ![Trivy pipeline](docs/screenshots/06-trivy-jenkins-pipeline.png) | Trivy pipeline stage |
| ![Backend scan](docs/screenshots/07-trivy-backend-result.png) | Backend image scan |
| ![Frontend scan](docs/screenshots/08-trivy-frontend-results.png) | Frontend image scan |

### Continuous Integration reports and test evidence

| Screenshot | Evidence |
|---|---|
| ![Pipeline reports](docs/screenshots/09-jenkins-pipeline-reports-success.png) | Pipeline report generation |
| ![Backend tests](docs/screenshots/10-jenkins-backend-test-results.png) | Backend test results |
| ![Build artifacts](docs/screenshots/11-jenkins-build-artifacts.png) | Archived CI artifacts |

### Latest Jenkins CI/CD Evidence — Build #20

Build #20 completed successfully, including ECR image publishing and EKS deployment. The following screenshots provide evidence from the actual Jenkins pipeline and deployed Kubernetes workloads.

| Screenshot | Evidence |
|---|---|
| ![Jenkins Build 20 success](docs/screenshots/41-jenkins-build-20-full-success.png) | All Jenkins pipeline stages completed successfully |
| ![Build 20 ECR push](docs/screenshots/42-jenkins-build-20-ecr-push.png) | Backend and frontend images pushed to Amazon ECR |
| ![Build 20 EKS deployment](docs/screenshots/43-jenkins-build-20-eks-deployment.png) | Jenkins updated EKS workloads and verified deployment rollouts |
| ![Build 20 EKS workloads](docs/screenshots/44-eks-build-20-workloads-healthy.png) | Backend and frontend deployments and Kubernetes pods verified healthy |

The previous Build #19 evidence is retained below for historical CI and security-scan results.

### Previous Jenkins CI Evidence — Build #19

Build #19 completed successfully. The evidence below is from the actual Jenkins build.

| Screenshot | Evidence |
|---|---|
| ![Jenkins Build 19 success](docs/screenshots/37-jenkins-build-19-success.png) | Successful pipeline stages and post-build actions |
| ![Backend Trivy scan](docs/screenshots/38-jenkins-build-19-backend-trivy.png) | Backend container image vulnerability scan |
| ![Frontend Trivy scan](docs/screenshots/39-jenkins-build-19-frontend-trivy.png) | Frontend container image vulnerability scan |
| ![Build 19 artifacts](docs/screenshots/40-jenkins-build-19-artifacts.png) | Archived JUnit and Trivy reports and test trend |

Build #19 archived `backend-junit.xml`, `trivy-backend.json` and `trivy-frontend.json`. Both npm dependency audits reported zero vulnerabilities. The configured Trivy HIGH and CRITICAL vulnerability gates passed.

### Monitoring and Observability Evidence

The following screenshots demonstrate the successfully implemented Prometheus and Grafana monitoring stack.

| Screenshot | Description |
|---|---|
| ![Prometheus targets](docs/screenshots/12-prometheus-targets-up.png) | Prometheus backend target successfully reporting UP |
| ![Prometheus HTTP metrics](docs/screenshots/13-prometheus-http-metrics.png) | CloudForge HTTP request metrics collected by Prometheus |
| ![Grafana dashboard](docs/screenshots/14-grafana-cloudforge-dashboard.png) | Grafana application monitoring dashboard with HTTP and latency metrics |
| ![Docker monitoring stack](docs/screenshots/15-docker-compose-monitoring-stack.png) | Running application, CI, and monitoring containers |

### AWS Deployment Evidence

| Screenshot | Evidence |
|---|---|
| ![EC2 running](docs/screenshots/16-aws-ec2-instance-running.png) | AWS EC2 instance running with successful status checks |
| ![CloudForge dashboard](docs/screenshots/17-aws-cloudforge-live-dashboard.png) | Live CloudForge application hosted on AWS EC2 |
| ![API and Redis](docs/screenshots/18-aws-api-redis-healthy.png) | Backend readiness and Redis connectivity |
| ![Prometheus target](docs/screenshots/19-aws-prometheus-target-up.png) | Prometheus backend target reporting UP |
| ![ECR images](docs/screenshots/20-ecr-container-images.png) | Tagged container images in Amazon ECR |
| ![Running containers](docs/screenshots/21-aws-cloudforge-containers-running.png) | CloudForge and Jenkins containers running on EC2 |
| ![AWS Grafana dashboard](docs/screenshots/22-aws-grafana-cloudforge-dashboard.png) | CloudForge AWS application monitoring with Prometheus metrics in Grafana |
| ![CloudWatch backend logs](docs/screenshots/23-cloudwatch-backend-logs.png) | CloudWatch collecting Docker backend logs from AWS EC2 |
| ![CloudWatch CPU alarm](docs/screenshots/24-cloudwatch-cpu-alarm-sns.png) | EC2 CPU monitoring with an 80% threshold and SNS email notifications |
| ![CloudWatch memory and disk metrics](docs/screenshots/25-cloudwatch-ec2-memory-disk-metrics.png) | EC2 memory and root disk utilization collected through the CloudWatch Agent |
| ![CloudWatch memory and disk alarms](docs/screenshots/26-cloudwatch-memory-disk-alarms.png) | CloudWatch memory and disk alarms with SNS actions enabled |
### Terraform and Amazon EKS Evidence

| Screenshot | Evidence |
|---|---|
| ![Terraform Kubernetes validation](docs/screenshots/27-terraform-validation-kubernetes-1.37.png) | Terraform validation and Kubernetes 1.37 configuration |
| ![Terraform network subnet tags](docs/screenshots/28-terraform-network-subnet-tags-validation.png) | Terraform network and subnet tag validation |
| ![EKS worker migration](docs/screenshots/29-eks-m7i-worker-migration.png) | EKS worker node migration to the m7i instance family |
| ![EKS metrics server](docs/screenshots/30-eks-metrics-server.png) | Metrics Server deployment in Amazon EKS |
| ![EKS Redis persistent storage](docs/screenshots/31-eks-redis-persistent-storage.png) | Redis persistent storage configuration in EKS |
| ![Redis persistence test](docs/screenshots/32-redis-data-persistence-test.png) | Redis data persistence verification |
| ![EKS frontend deployment](docs/screenshots/33-eks-frontend-deployment-success.png) | Successful frontend deployment in EKS |
| ![EKS frontend backend connectivity](docs/screenshots/34-eks-frontend-backend-connectivity.png) | Frontend-to-backend connectivity verification in EKS |
| ![EKS Grafana monitoring](docs/screenshots/35-eks-grafana-monitoring-dashboard.png) | Grafana dashboard showing EKS backend request, memory, CPU and scrape-health monitoring |
| ![Kubernetes infrastructure dashboard](docs/screenshots/36-kubernetes-infrastructure-dashboard.png) | CloudForge Kubernetes infrastructure dashboard |

## Amazon EKS Deployment

CloudForge includes a Kubernetes deployment on Amazon Elastic Kubernetes Service (EKS). The application runs in the `cloudforge` namespace with separate frontend and backend workloads and Redis as the application data service.

### 1. EKS architecture

The Kubernetes deployment includes:

| Component | Kubernetes resource | Purpose |
|---|---|---|
| CloudForge namespace | Namespace | Isolates application resources |
| Backend | Deployment | Runs Node.js and Express API replicas |
| Backend API | ClusterIP Service | Internal backend connectivity |
| Frontend | Deployment | Runs React application through Nginx |
| Frontend service | ClusterIP Service | Exposes frontend inside the cluster |
| Redis | StatefulSet | Provides persistent application data |
| Redis services | Services | Provides Redis service discovery |
| Redis storage | PersistentVolumeClaim | Provides persistent storage |
| Backend permissions | ServiceAccount and RBAC | Controls Kubernetes API access |
| Storage | StorageClass | Defines EBS gp3 volume provisioning |

### 2. Kubernetes manifest structure

The repository contains Kubernetes manifests under:

```text
kubernetes/
├── namespace.yaml
├── backend/
│   ├── deployment.yaml
│   ├── rbac.yaml
│   └── service.yaml
├── frontend/
│   ├── deployment.yaml
│   └── service.yaml
├── redis/
│   ├── client-service.yaml
│   ├── service.yaml
│   └── statefulset.yaml
├── storage/
│   └── gp3-storageclass.yaml
└── tailscale/
```

Review the manifests before using them in a new environment. They represent the repository configuration and may not match every detail of the currently running cluster.

### 3. Connect to an existing EKS cluster

Configure AWS CLI authentication using your approved method.

Update the kubeconfig for an existing cluster:

```bash
aws eks update-kubeconfig \
  --region <AWS_REGION> \
  --name <EKS_CLUSTER_NAME>
```

Verify the current context and cluster access:

```bash
kubectl config current-context
kubectl get nodes
kubectl get namespaces
```

The commands require appropriate AWS IAM and Kubernetes permissions.

### 4. Inspect the CloudForge namespace

```bash
kubectl get namespace cloudforge
kubectl get all -n cloudforge
kubectl get pvc -n cloudforge
```

Inspect workload and service details:

```bash
kubectl get deployments -n cloudforge
kubectl get statefulsets -n cloudforge
kubectl get services -n cloudforge
kubectl get pods -o wide -n cloudforge
```


### 5. Backend Kubernetes deployment

The backend runs as a Kubernetes Deployment with two replicas.

Its configuration includes:

- Node.js and Express API.
- Redis connectivity through the internal Redis service.
- Dedicated Kubernetes service account and RBAC configuration.
- Readiness and liveness probes.
- CPU and memory resource requests and limits.
- Hardened container security settings.

The backend Kubernetes Service exposes port `5000`.

### 6. Frontend Kubernetes deployment

The frontend runs as a Deployment with two replicas.

Its Nginx container:

- Serves the React frontend.
- Proxies `/api/` requests to the backend service.
- Proxies `/health/` requests to the backend.
- Uses a read-only root filesystem with writable temporary volumes.
- Includes Kubernetes health probes and resource controls.

The frontend Service exposes port `80`.

### 7. Redis StatefulSet and persistent storage

Redis runs as a StatefulSet with persistent storage.

The repository configuration includes:

- Redis 7 Alpine image.
- Append-only file persistence.
- The checked-in StatefulSet manifest requests a 2Gi PersistentVolumeClaim.
- Uses the `gp3` StorageClass.
- Uses `WaitForFirstConsumer` volume binding.
- Configures a `Retain` reclaim policy.

The 2Gi request describes the repository manifest. Actual live
cluster PVC capacity and StorageClass configuration must be
verified independently and may differ from the checked-in manifest.

Inspect Redis resources:

```bash
kubectl get statefulsets -n cloudforge
kubectl get pvc -n cloudforge
kubectl get pv
kubectl get storageclass gp3
```

Persistent storage helps preserve Redis data across pod replacement. It does not replace independent backups.

### 8. Backend Kubernetes RBAC

The repository defines a dedicated backend service account:

`cloudforge-backend`

The associated ClusterRole and ClusterRoleBinding provide read-only access to selected Kubernetes resources, including nodes, pods, services, namespaces, events and workload resources.

**Important:** Review the backend Deployment's `serviceAccountName` field before applying the manifests. The checked-in Deployment must explicitly reference the intended service account.

Do not grant cluster-admin permissions to the backend application.

### 9. Verify deployment health and rollouts

Inspect deployment readiness:

```bash
kubectl get deployments -n cloudforge
kubectl get pods -n cloudforge
```

Check rollout status:

```bash
kubectl rollout status deployment/backend -n cloudforge
kubectl rollout status deployment/frontend -n cloudforge
```

Inspect recent events:

```bash
kubectl get events -n cloudforge \
  --sort-by=.metadata.creationTimestamp
```

Inspect application logs:

```bash
kubectl logs deployment/backend -n cloudforge --tail=100
kubectl logs deployment/frontend -n cloudforge --tail=100
```

### 10. Verify backend application health

Use Kubernetes port forwarding:

```bash
kubectl port-forward \
  -n cloudforge \
  svc/backend 5000:5000
```

In another terminal:

```bash
curl -i http://localhost:5000/health
curl -i http://localhost:5000/health/ready
```

Stop port forwarding with `Ctrl+C` when finished.

### 11. Important deployment considerations

The checked-in Kubernetes manifests and the live deployment should not be assumed to be identical.

Before applying manifests to an existing cluster, verify:

- Container image tags and registry paths.
- ServiceAccount configuration.
- Resource requests and limits.
- Redis PVC and StorageClass configuration.
- Existing Services and ingress resources.
- Current deployment revision and rollback requirements.

The repository manifests contain older backend and frontend image tags compared with the images deployed in the latest verified environment. Applying them without reviewing the image references could roll back the running application.

The public AWS Application Load Balancer configuration is not represented by a tracked public Ingress manifest in the repository.

Use read-only inspection first. Do not apply or replace existing Kubernetes resources until the differences and impact have been reviewed.
## Prerequisites

The project has several implementation layers. Install the tools required
for the layer you intend to work on.

### Required for local application development

| Tool | Purpose |
|---|---|
| Git | Clone and manage the source repository |
| Docker Engine | Build and run application containers |
| Docker Compose plugin | Start the application and monitoring services |
| Node.js 22 and npm | Run backend tests and frontend validation locally |
| curl | Verify application and monitoring endpoints |
| Web browser | Access the frontend, Grafana and Prometheus |

The commands in this guide assume Linux or WSL with a working Docker
installation and permission to access the Docker daemon.

### Required for AWS and Kubernetes implementation

| Tool | Purpose |
|---|---|
| AWS CLI v2 | Configure AWS credentials and inspect AWS resources |
| Terraform >= 1.6.0 and < 2.0.0 | Validate and provision infrastructure |
| kubectl | Inspect and manage Kubernetes resources |
| eksctl (optional) | Additional EKS administration workflows |

You also need:

- An AWS account with permissions for the resources being provisioned.
- An IAM principal permitted to administer the EKS cluster.
- AWS credentials configured locally using a secure authentication method.
- A trusted public IP address or CIDR range for the EKS public API allowlist.
- An understanding of AWS costs, especially NAT Gateway, EKS, EC2 and
  persistent storage charges.

The Terraform configuration currently targets `ap-southeast-2` by default.
Review the region and all environment-specific values before using it.

### Required for Jenkins CI

- Docker Engine and Docker Compose.
- Access to the host Docker socket for the supplied local Jenkins setup.
- A GitHub repository connection and Jenkins job configuration.
- Sufficient disk space for Jenkins data, Docker images and Trivy cache.

The supplied Jenkins image installs Java 21, Node.js 22, Docker CLI and
the Docker Compose plugin. Trivy is run as a container by the pipeline.

### Important local configuration dependency

The application Compose file mounts these host files into the backend
container:

- `~/.kube/config`
- `~/.aws/credentials`
- `~/.aws/config`

Those paths must exist before starting the complete Compose stack.
The Kubernetes dashboard integration also requires a usable kubeconfig
and appropriate cluster access. AWS credentials and kubeconfig are
local configuration; never commit them to Git or place their contents
in this README.

---

## Local Setup

This guide covers running CloudForge locally using Docker Compose.

### 1. Clone the repository

```bash
git clone https://github.com/rajavarma21/cloud-native-devsecops-platform.git
cd cloud-native-devsecops-platform
```

### 2. Configure environment variables

Create your local environment file:

```bash
cp .env.example .env
vim .env
```

Configure a strong local Grafana password:

```dotenv
GRAFANA_ADMIN_USER=admin
GRAFANA_ADMIN_PASSWORD=replace-with-a-strong-password
```

The Jenkins integration settings (`JENKINS_URL`, `JENKINS_USER` and
`JENKINS_API_TOKEN`) are optional. Configure all three with your Jenkins
instance URL, username and API token to enable the backend Jenkins build-status
endpoint. If they are not configured, the endpoint reports that Jenkins
integration is unavailable; the rest of the application can still run.

Save the file. The `.env` file is excluded from Git. Never commit credentials.

### 3. Install and validate application dependencies

Backend:

```bash
cd application/backend
npm ci
npm test
cd ../..
```

Frontend:

```bash
cd application/frontend
npm ci
npm run lint
npm run build
cd ../..
```

### 4. Configure AWS and Kubernetes access

The current Docker Compose configuration mounts these host files:

```text
~/.kube/config
~/.aws/credentials
~/.aws/config
```

For AWS/EKS integration, configure AWS CLI credentials using your approved authentication method.

For an existing EKS cluster:

```bash
aws eks update-kubeconfig \
  --region <AWS_REGION> \
  --name <EKS_CLUSTER_NAME>
```

Verify access:

```bash
aws sts get-caller-identity
kubectl config current-context
kubectl get nodes
```

These commands require valid credentials, an existing cluster and appropriate permissions.

**Important:** The current Compose configuration declares all three host-file mounts. Ensure the referenced files exist before starting the complete stack. A valid kubeconfig and cluster permissions are required for Kubernetes dashboard functionality. Do not commit credentials or kubeconfig files.

### 5. Validate Docker Compose

From the repository root:

```bash
docker compose config --quiet
```

This validates Compose configuration and environment-variable interpolation.

### 6. Start the application

```bash
docker compose up -d --build
```

Check running services:

```bash
docker compose ps
```

Inspect logs:

```bash
docker compose logs --tail=100 backend
docker compose logs --tail=100 frontend
docker compose logs --tail=100 redis
```

### 7. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:5001 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

### 8. Verify backend and Redis health

```bash
curl -i http://localhost:5001/health
curl -i http://localhost:5001/health/ready
```

Test the Redis-backed counter:

```bash
curl -X POST http://localhost:5001/api/counter/increment
```

### 9. Verify Prometheus

```bash
curl http://localhost:9090/-/healthy
curl -s 'http://localhost:9090/api/v1/targets'
```

The `cloudforge-backend` target should report `up` when the backend is healthy and metrics are being scraped.

### 10. Verify Grafana

```bash
curl http://localhost:3000/api/health
```

A healthy response should include:

```json
{
  "database": "ok"
}
```

Open Grafana in your browser and verify that the Prometheus datasource and dashboard are available.
## Application Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend service information |
| GET | `/health` | Application health check |
| GET | `/health/ready` | Readiness and Redis dependency check |
| POST | `/api/counter/increment` | Increment Redis counter |
| GET | `/metrics` | Prometheus metrics endpoint |

The `/metrics` endpoint exposes application and Node.js runtime metrics for Prometheus collection.

---

## Monitoring and Observability

### Prometheus

Prometheus collects backend metrics using the configuration:

`monitoring/prometheus/prometheus.yml`

The backend target is:

```yaml
scrape_configs:
  - job_name: "cloudforge-backend"
    metrics_path: /metrics
    static_configs:
      - targets: ["backend:5000"]
```

Scrape interval: 15 seconds.

### Application metrics

The backend exposes:

| Metric | Description |
|---|---|
| `cloudforge_http_requests_total` | Total HTTP requests |
| `cloudforge_http_request_duration_seconds` | HTTP request duration histogram |
| Node.js default metrics | Runtime and process metrics |

HTTP request metrics include method, route and response status labels.

The `/metrics` endpoint is excluded from application HTTP request instrumentation to avoid counting Prometheus scrape traffic as normal application traffic.

### Grafana

Grafana is configured to load its Prometheus datasource automatically.

Provisioning files:

```text
monitoring/grafana/
├── provisioning/
│   ├── datasources/
│   │   └── prometheus.yml
│   └── dashboards/
│       └── dashboards.yml
└── dashboards/
    └── cloudforge-dashboard.json
```

The CloudForge dashboard is designed to display:

- HTTP requests per second.
- HTTP requests grouped by route.
- API response latency (p95).
- HTTP response status codes.
- Node.js process memory.

Dashboard panels depend on available Prometheus samples and successful datasource provisioning.

**EKS backend monitoring:** The local Prometheus instance also scrapes the EKS backend through a `kubectl port-forward` bound to the Docker bridge interface (`172.21.0.1:5002`). This is a temporary connectivity arrangement: the port-forward process must remain running for the EKS target to stay available. It is not a persistent production monitoring connection.

---

### AWS CloudWatch

Amazon CloudWatch provides centralized backend log collection and EC2 infrastructure monitoring.

**CloudWatch Logs**

- Log group: `cloudforge/backend`
- Log stream: EC2 instance backend log stream.
- Docker backend logs are collected using the CloudWatch Agent.
- Log retention: 30 days.

**CloudWatch Metrics**

The CloudWatch Agent collects host-level metrics at 60-second intervals.

| Namespace | Metric | Description |
|---|---|---|
| AWS/EC2 | `CPUUtilization` | EC2 CPU utilization |
| CWAgent | `mem_used_percent` | EC2 memory utilization |
| CWAgent | `disk_used_percent` | Root filesystem disk utilization |

**CloudWatch Alarms**

| Alarm | Threshold | Evaluation |
|---|---|---|
| `cloudforge-ec2-high-cpu` | CPU > 80% | 3 of 3 periods, 5 minutes each |
| `cloudforge-ec2-high-memory` | Memory > 85% | 3 of 3 periods, 5 minutes each |
| `cloudforge-ec2-high-disk` | Disk > 85% | 3 of 3 periods, 5 minutes each |

All three alarms are configured with missing data treated as not breaching and connected to the `cloudforge-alerts` SNS topic.

**SNS Notifications**

Amazon SNS delivers email notifications for CloudWatch alarm actions. An independent SNS test notification was successfully published and received by the subscribed email address.

## Jenkins CI Pipeline

CloudForge uses Jenkins to automate application validation, dependency auditing, container image builds and vulnerability scanning.

The Jenkins pipeline is defined in the repository-root `Jenkinsfile`.

### 1. Jenkins architecture and configuration

The project provides a separate Compose configuration for Jenkins:

```text
docker-compose.jenkins.yml
jenkins/
└── Dockerfile
Jenkinsfile
```

The Jenkins container is configured with:

- Jenkins LTS with Java 21.
- Node.js 22 for application validation.
- Docker CLI and Docker Compose.
- Access to the host Docker socket for container image builds.
- Persistent Jenkins home storage.
- Redis service for Jenkins integration.

**Important security consideration:** Access to the host Docker socket provides powerful control over the Docker host. Keep Jenkins bound to localhost during local development and do not expose it publicly without appropriate access controls.

### 2. Start Jenkins

From the repository root:

```bash
export DOCKER_GID="$(stat -c '%g' /var/run/docker.sock)"

docker compose -f docker-compose.jenkins.yml up -d --build
```

Check Jenkins container status:

```bash
docker compose -f docker-compose.jenkins.yml ps
```

Access Jenkins:

```text
http://localhost:8081
```

The Jenkins service uses persistent storage so that Jenkins configuration and job data survive container restarts.

### 3. Configure the Jenkins CI job

Create a Jenkins Pipeline job named:

```text
CloudForge-CI
```

Configure the job to use the GitHub repository:

```text
https://github.com/rajavarma21/cloud-native-devsecops-platform.git
```

Select **Pipeline script from SCM**, choose Git, and configure the repository URL and `main` branch.

Set the script path to:

```text
Jenkinsfile
```

Save the job and run a build.

Repository access credentials should be configured through Jenkins credentials when private repository access is required. Never place access tokens directly in the Jenkinsfile or README.

### 4. Pipeline stages

The current Jenkinsfile implements the following CI/CD stages:

| Stage | Implementation |
|---|---|
| Checkout | Retrieves the repository source code |
| Prepare Reports | Creates the report directory |
| Validate Docker Compose | Validates the Compose configuration |
| Backend Tests | Installs backend dependencies and runs automated tests with JUnit output |
| Dependency Audit | Runs backend `npm audit --audit-level=high` |
| Frontend CI Validation | Runs frontend `npm ci`, ESLint, production build and npm audit |
| Build Docker Images | Builds backend and frontend images using Docker |
| Container Image Security Scan | Scans both images using Trivy with HIGH and CRITICAL severity gates and exit code 1 |
| Push Images to ECR | Authenticates to Amazon ECR and pushes commit-tagged backend and frontend images |
| Deploy to EKS | Updates backend and frontend Kubernetes deployments and verifies rollout status |

The container image scanner currently uses `aquasec/trivy:latest`.
The Trivy image tag is not pinned to a specific version.

### Post-build reporting

The Jenkinsfile uses its `post` section to:

- Publish backend JUnit test results when the report exists.
- Archive generated reports from `reports/**`.
- Fingerprint archived artifacts.
- Print pipeline success or failure messages.

The archived reports include:

- `backend-junit.xml`
- `trivy-backend.json`
- `trivy-frontend.json`

**CI/CD scope:** Jenkins Build #20 successfully completed the end-to-end pipeline, including testing, dependency auditing, image building, Trivy scanning, ECR publishing and EKS deployment. Images use Git commit-based tags. The deployment stage updates the backend and frontend workloads and checks rollout completion.

## DevSecOps and Security

The project integrates security validation into the CI pipeline.

### npm audit

Checks backend and frontend dependency vulnerabilities. Both application dependency audits are included in the CI workflow.

### Trivy

Scans backend and frontend container images.

The configured scan focuses on HIGH and CRITICAL severity findings and uses a non-zero exit code to enforce the configured vulnerability gate.

### Application security

- Helmet security headers.
- CORS origin restriction.
- JSON request size limit.
- Redis readiness validation.
- Non-root backend container runtime.
- Environment-based Grafana credentials.
- Git exclusion of local secrets.

A successful security scan is not proof that an image or application is completely vulnerability-free. Findings must be reviewed against the affected package, version and available fixes.

---

## Repository Structure

```text
cloud-native-devsecops-platform/
│
├── application/
│   ├── backend/
│   │   ├── src/
│   │   │   └── server.js
│   │   ├── tests/
│   │   │   └── health.test.js
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── package-lock.json
│   │
│   └── frontend/
│       ├── src/
│       ├── public/
│       ├── Dockerfile
│       └── package.json
│
├── monitoring/
│   ├── prometheus/
│   │   └── prometheus.yml
│   └── grafana/
│       ├── provisioning/
│       │   ├── datasources/
│       │   │   └── prometheus.yml
│       │   └── dashboards/
│       │       └── dashboards.yml
│       └── dashboards/
│           └── cloudforge-dashboard.json
│
├── docs/
│   └── screenshots/
│
├── jenkins/
│   └── Dockerfile
│
├── Jenkinsfile
├── docker-compose.yml
├── docker-compose.jenkins.yml
├── .gitignore
├── .env.example
└── README.md
```

---

## End-to-End Validation

Use this checklist to verify the CloudForge application and its DevSecOps components after deployment.

### 1. Validate local Docker Compose services

```bash
docker compose ps
docker compose config --quiet
```

Confirm that the application and monitoring services are running.

### 2. Validate backend health and Redis

```bash
curl -i http://localhost:5001/health
curl -i http://localhost:5001/health/ready
```

Test the Redis-backed counter:

```bash
curl -X POST http://localhost:5001/api/counter/increment
```

### 3. Validate frontend availability

```bash
curl -I http://localhost:8080
```

Confirm that the frontend responds successfully and that API requests can reach the backend.

### 4. Validate Prometheus metrics

```bash
curl http://localhost:5001/metrics
curl http://localhost:9090/-/healthy
```

Check Prometheus targets:

```bash
curl -s 'http://localhost:9090/api/v1/targets'
```

Confirm that the backend target reports `up`.

### 5. Validate Grafana

```bash
curl http://localhost:3000/api/health
```

Open Grafana and verify the Prometheus datasource and CloudForge dashboard.

### 6. Validate Jenkins CI

Open:

`http://localhost:8081`

Check the latest `CloudForge-CI` build and verify:

- Backend tests passed.
- Frontend lint and production build passed.
- Dependency audits completed.
- Docker images built successfully.
- Trivy security scans passed.
- JUnit and Trivy reports were archived.

### 7. Validate Amazon EKS

```bash
kubectl get deployments -n cloudforge
kubectl get pods -n cloudforge
kubectl get services -n cloudforge
kubectl get pvc -n cloudforge
```

Check backend and frontend rollout status:

```bash
kubectl rollout status deployment/backend -n cloudforge
kubectl rollout status deployment/frontend -n cloudforge
```

### 8. Validate infrastructure and security evidence

Review:

- Terraform validation and execution plan.
- ECR image repository and image tags.
- Kubernetes RBAC configuration.
- Redis persistent storage.
- Jenkins dependency and container vulnerability reports.
- Prometheus and Grafana monitoring evidence.

**Important:** These checks are validation procedures, not deployment commands. They do not automatically publish images, apply Terraform changes or update Kubernetes resources.
## Troubleshooting

### Check running containers

```bash
docker compose ps
```

### Check backend logs

```bash
docker compose logs --tail=100 backend
```

### Check Prometheus logs

```bash
docker compose logs --tail=100 prometheus
```

### Check Grafana logs

```bash
docker compose logs --tail=100 grafana
```

### Check monitoring configuration

```bash
docker compose config --quiet
```

### Run backend tests

```bash
cd application/backend

npm ci
npm test
```

### Investigate Jenkins failures

1. Open the failed Jenkins build.
2. Review the failing stage.
3. Inspect Console Output.
4. Review JUnit and Trivy reports.
5. Fix the underlying issue and rerun the pipeline.

---
### Docker Compose configuration or startup failure

Validate the Compose configuration:

```bash
docker compose config --quiet
```

Check service status:

```bash
docker compose ps
```

Inspect service logs:

```bash
docker compose logs --tail=100 backend frontend redis
```

Check that the required `.env` file and host configuration mounts exist. The current Compose configuration references local AWS and Kubernetes configuration files.

### Backend or Redis connectivity failure

Check backend readiness:

```bash
curl -i http://localhost:5001/health/ready
```

Inspect Redis logs:

```bash
docker compose logs --tail=100 redis
```

Inspect backend logs:

```bash
docker compose logs --tail=100 backend
```

Verify that the Redis service is running and that the backend uses the expected Redis service URL.

### Frontend or API connectivity failure

Check frontend availability:

```bash
curl -I http://localhost:8080
```

Check backend health:

```bash
curl -i http://localhost:5001/health
```

Inspect frontend Nginx logs:

```bash
docker compose logs --tail=100 frontend
```

Verify the frontend API proxy configuration and backend service availability.

### Jenkins build failure

Inspect the Jenkins service:

```bash
docker compose -f docker-compose.jenkins.yml ps
```

Check Jenkins logs:

```bash
docker compose -f docker-compose.jenkins.yml logs --tail=100 jenkins
```

Review the failed Jenkins stage and its Console Output. Inspect the JUnit and Trivy reports to identify the failing validation or security gate.

### Terraform validation or planning failure

From the development environment:

```bash
cd terraform/environments/dev
terraform validate
terraform plan
```

Check AWS identity:

```bash
aws sts get-caller-identity
```

Verify provider configuration, required variables, AWS permissions and network CIDR settings.

Do not apply or destroy infrastructure as a troubleshooting shortcut. Review the Terraform state and proposed plan before any approved infrastructure operation.

### Kubernetes pods not becoming ready

Inspect workloads:

```bash
kubectl get pods -n cloudforge
kubectl get deployments -n cloudforge
```

Inspect pod events:

```bash
kubectl get events -n cloudforge \
  --sort-by=.metadata.creationTimestamp
```

Inspect backend logs:

```bash
kubectl logs deployment/backend -n cloudforge --tail=100
```

Check readiness probes, image availability, resource limits, service configuration and Redis connectivity.

### Kubernetes persistent storage failure

Inspect persistent volume claims:

```bash
kubectl get pvc -n cloudforge
kubectl get pv
kubectl get storageclass gp3
```

Check PVC status, EBS CSI driver availability, storage provisioning events and the configured StorageClass.

Do not delete PVCs or persistent volumes as a troubleshooting shortcut.

### Prometheus target unavailable

Inspect Prometheus targets:

```bash
curl -s 'http://localhost:9090/api/v1/targets'
```

Verify the backend metrics endpoint:

```bash
curl http://localhost:5001/metrics
```

For EKS metrics, verify that the required Kubernetes port-forward is still running and that the configured Prometheus target is reachable.

### Grafana dashboard has no data

Check Grafana health:

```bash
curl http://localhost:3000/api/health
```

Verify that the Prometheus datasource is healthy and that the dashboard queries match the metrics currently exposed by the backend.

### General troubleshooting approach

1. Inspect service and pod status.
2. Review application and infrastructure logs.
3. Verify network connectivity and service endpoints.
4. Check configuration and permissions.
5. Identify the root cause before changing resources.
6. Repeat the relevant health and integration checks after an approved fix.

## Future Enhancements

The following checklist distinguishes implemented capabilities from planned engineering improvements.

**Completed implementation and documentation**

- [x] AWS EC2 application deployment using Docker Compose.
- [x] Amazon ECR repository creation with immutable image tags.
- [x] Prometheus and Grafana monitoring deployment.
- [x] AWS deployment verification and documentation.
- [x] Terraform modules for AWS networking, IAM, ECR and EKS.
- [x] Provision and verify the Amazon EKS environment.
- [x] Deploy and verify CloudForge application workloads on EKS.
- [x] Configure CloudWatch backend log collection with 30-day retention.
- [x] Collect EC2 CPU, memory and root disk utilization metrics.
- [x] Configure CloudWatch CPU, memory and disk alarms with SNS email notifications.
- [x] Document local setup, Terraform validation, EKS deployment and end-to-end verification.
- [x] Document Jenkins CI stages, dependency audits and Trivy security scanning.
- [x] Configure Jenkins to publish commit-tagged backend and frontend images to Amazon ECR.
- [x] Configure Jenkins to deploy backend and frontend images to Amazon EKS.
- [x] Verify EKS deployment rollouts and capture Build #20 evidence.

**Planned improvements**
- [ ] Improve Prometheus alerting and infrastructure monitoring.
- [ ] Review container image version pinning and security.
- [ ] Improve automated deployment health checks and rollback.
- [ ] Document AWS cost optimization and safe resource cleanup.

---

## Skills Demonstrated

- Docker and Docker Compose.
- Jenkins CI/CD pipeline development, including Amazon ECR publishing and Amazon EKS deployment.
- Node.js and Express application deployment.
- Redis integration.
- Automated backend testing.
- npm dependency auditing.
- Trivy container image vulnerability scanning.
- Prometheus instrumentation and metrics collection.
- Grafana datasource and dashboard provisioning.
- Terraform infrastructure as code and AWS EKS.
- Kubernetes workloads, services and persistent storage.
- EKS application monitoring with Prometheus and Grafana.
- Git and GitHub project management.
- Linux and WSL troubleshooting.
- DevSecOps practices and observability.
- AWS CloudWatch Logs and infrastructure metrics.
- CloudWatch Agent configuration and monitoring.
- CloudWatch alarms and Amazon SNS notifications.
- AWS IAM instance roles and permissions.
---

## Author

**Raja Veyyala**

GitHub: [@rajavarma21](https://github.com/rajavarma21)

**Project:** CloudForge

**Repository:** [cloud-native-devsecops-platform](https://github.com/rajavarma21/cloud-native-devsecops-platform)
