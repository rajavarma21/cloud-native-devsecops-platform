import { useEffect, useState } from 'react'
import {
  Activity, ShieldCheck, GitBranch, Boxes, LayoutDashboard,
  Server, Settings, Bell, Search, CheckCircle2, Clock3,
  ArrowUpRight, ArrowDownRight, Container, Workflow,
  Menu, X, CircleDot, LockKeyhole, Cloud, Zap, ExternalLink
} from 'lucide-react'
import './App.css'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Deployments', icon: GitBranch },
  { label: 'Security Center', icon: ShieldCheck },
  { label: 'Infrastructure', icon: Boxes },
  { label: 'Services', icon: Server },
]

const services = [
  {
    name: 'Frontend',
    detail: 'React · Vite · Nginx',
    port: '8080',
    color: 'purple',
  },
  {
    name: 'Backend API',
    detail: 'Node.js · Express',
    port: '5001',
    color: 'blue',
  },
  {
    name: 'Cache layer',
    detail: 'Redis',
    port: '6379',
    color: 'orange',
  },
]

const pipeline = [
  { name: 'Source', detail: 'Git checkout', icon: GitBranch },
  { name: 'Build', detail: 'Docker image', icon: Container },
  { name: 'Security', detail: 'Vulnerability scan', icon: ShieldCheck },
  { name: 'Deploy', detail: 'Kubernetes', icon: Cloud },
]

function App() {
  const [active, setActive] = useState('Overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notice, setNotice] = useState(false)
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

  const [apiHealth, setApiHealth] = useState('checking')
  const [redisHealth, setRedisHealth] = useState('checking')
  const [frontendHealth, setFrontendHealth] = useState('checking')
  const [kubernetesOverview, setKubernetesOverview] = useState(null)
  const [kubernetesLoading, setKubernetesLoading] = useState(true)
  const [kubernetesError, setKubernetesError] = useState(null)
  const [jenkinsBuild, setJenkinsBuild] = useState(null)
  const [jenkinsLoading, setJenkinsLoading] = useState(true)
  const [jenkinsError, setJenkinsError] = useState(null)

useEffect(() => {
    let active = true
        async function checkFrontendHealth() {
      try {
        const response = await fetch(window.location.origin, {
          method: 'HEAD',
          cache: 'no-store',
        })

        if (!active) return

        setFrontendHealth(response.ok ? 'healthy' : 'unavailable')
      } catch {
        if (!active) return
        setFrontendHealth('unavailable')
      }
    }
	async function checkHealth() {
      try {
        const response = await fetch(`${API_BASE_URL}/health/ready`)
        const data = await response.json()

        if (!active) return

        if (response.ok && data.status === 'ready') {
          setApiHealth('healthy')
          setRedisHealth(data.dependencies?.redis === 'connected' ? 'healthy' : 'unavailable')
        } else {
          setApiHealth('unavailable')
          setRedisHealth('unavailable')
        }
      } catch {
        if (!active) return
        setApiHealth('unavailable')
        setRedisHealth('unavailable')
      }
    }

    checkHealth()
    checkFrontendHealth()

    const interval = setInterval(() => {
      checkHealth()
      checkFrontendHealth()
    }, 15000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [API_BASE_URL])
useEffect(() => {
    let active = true

    async function fetchKubernetesOverview() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/kubernetes/overview`,
          { cache: 'no-store' }
        )

        if (!response.ok) {
          throw new Error(`Kubernetes API returned ${response.status}`)
        }

        const data = await response.json()

        if (data.status !== 'connected' || !data.summary) {
          throw new Error('Invalid Kubernetes overview response')
        }

        if (!active) return

        setKubernetesOverview(data)
        setKubernetesError(null)
      } catch (error) {
        if (!active) return

        setKubernetesError(error.message)
      } finally {
        if (active) setKubernetesLoading(false)
      }
    }

    fetchKubernetesOverview()

    const interval = setInterval(fetchKubernetesOverview, 15000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [API_BASE_URL])

  useEffect(() => {
    let active = true

    async function fetchJenkinsBuild() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/jenkins/status`,
          { cache: 'no-store' }
        )

        if (!response.ok) {
          throw new Error(`Jenkins API returned ${response.status}`)
        }

        const data = await response.json()

        if (!active) return

        setJenkinsBuild(data)
        setJenkinsError(null)
      } catch (error) {
        if (!active) return
        setJenkinsError(error.message)
      } finally {
        if (active) setJenkinsLoading(false)
      }
    }

    fetchJenkinsBuild()

    const interval = setInterval(fetchJenkinsBuild, 30000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [API_BASE_URL])

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Zap size={22} fill="currentColor" /></div>
          <div>
            <strong>Cloud<span>Forge</span></strong>
            <small>DEVSECOPS PLATFORM</small>
          </div>
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace">
          <div className="workspace-avatar">C</div>
          <div className="workspace-copy"><strong>Cloud Native Platform</strong><small>Personal workspace</small></div>
          <CircleDot size={15} className="workspace-dot" />
        </div>

        <div className="nav-label">PLATFORM</div>
        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${active === label ? 'nav-active' : ''}`}
              onClick={() => { setActive(label); setMobileOpen(false) }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><ShieldCheck size={20} /></div>
            <strong>Security first.</strong>
            <p>Build securely. Ship confidently.</p>
            <span className="security-tag"><span /> Security-aware workflow</span>
          </div>
          <button className="nav-item settings-item" onClick={() => setActive('Settings')}>
            <Settings size={18} /><span>Settings</span>
          </button>
          <div className="profile">
            <div className="profile-avatar">DV</div>
            <div className="profile-copy"><strong>DevOps Engineer</strong><small>Platform administrator</small></div>
            <CircleDot size={13} className="online-dot" />
          </div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-overlay" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
            <div className="breadcrumb">Platform <span>/</span> <strong>{active}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="environment"><span /> AWS EC2 ENVIRONMENT <ChevronMark /></div>
            <span className="quick-link" title="Access Jenkins through an SSH tunnel">
  Jenkins · Private
</span>
            <a
              className="quick-link"
              href="https://github.com/rajavarma21/cloud-native-devsecops-platform"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ExternalLink size={14} />
            </a>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice(!notice)}>
              <Bell size={19} /><i />
            </button>
            <div className="top-avatar">DV</div>
          </div>
        </header>

        {notice && <div className="notice-popover">You're all caught up. No new notifications.</div>}

        {active === 'Deployments' && (
          <section className="panel deployment-view">
            <div className="panel-heading">
              <div>
                <div className="panel-kicker">CONTINUOUS DELIVERY</div>
                <h2>Jenkins pipeline</h2>
              </div>
              <span className="subtle-badge">
                <Activity size={13} /> LIVE JENKINS INTEGRATION
              </span>
            </div>

            <p className="panel-description">
              Live CI/CD build information from your CloudForge Jenkins pipeline.
              Automatically refreshed every 30 seconds.
            </p>

            <div className="service-row">
              <div className="service-copy">
                <strong>CloudForge-CI</strong>
                <span>Jenkins continuous integration pipeline</span>
              </div>

              <span className={`subtle-badge ${
                jenkinsLoading ? '' :
                jenkinsError || jenkinsBuild?.status === 'unavailable'
                  ? 'unavailable'
                  : jenkinsBuild?.status === 'SUCCESS'
                    ? 'healthy'
                    : jenkinsBuild?.status === 'FAILURE'
                      ? 'unavailable'
                      : ''
              }`}>
                {jenkinsLoading
                  ? 'LOADING'
                  : jenkinsError
                    ? 'UNAVAILABLE'
                    : jenkinsBuild?.status === 'SUCCESS'
                      ? 'SUCCESS'
                      : jenkinsBuild?.status === 'FAILURE'
                        ? 'FAILED'
                        : jenkinsBuild?.status || 'UNKNOWN'}
              </span>
            </div>

            {jenkinsLoading && (
              <p className="panel-description">
                Fetching the latest Jenkins build...
              </p>
            )}

            {jenkinsError && (
              <p className="panel-description">
                Jenkins connection error: {jenkinsError}
              </p>
            )}

            {!jenkinsLoading && !jenkinsError && jenkinsBuild && (
              <>
                {jenkinsBuild.buildNumber !== null && (
                  <div className="content-grid">
                    <div className="service-row">
                      <div className="service-copy">
                        <strong>Latest build</strong>
                        <span>Build #{jenkinsBuild.buildNumber}</span>
                      </div>
                    </div>

                    <div className="service-row">
                      <div className="service-copy">
                        <strong>Build duration</strong>
                        <span>
                          {jenkinsBuild.duration != null
                            ? `${(jenkinsBuild.duration / 1000).toFixed(2)} seconds`
                            : 'Not available'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {jenkinsBuild.timestamp && (
                  <div className="service-row">
                    <div className="service-copy">
                      <strong>Last build time</strong>
                      <span>
                        {new Date(jenkinsBuild.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}

                {jenkinsBuild.buildUrl && (
                  <div className="deployment-actions">
                    <a
                      className="primary-button"
                      href={jenkinsBuild.buildUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open Jenkins build <ExternalLink size={15} />
                    </a>
                  </div>
                )}

                {jenkinsBuild.status === 'no_builds' && (
                  <p className="panel-description">
                    No Jenkins builds have been recorded yet.
                  </p>
                )}
              </>
            )}
          </section>
        )}
                 {active === 'Services' && (
            <section className="page-content">
              <section className="welcome-row">
                <div>
                  <div className="eyebrow">
                    <span className="eyebrow-dot" /> SERVICE MONITORING
                  </div>
                  <h1>Services</h1>
                  <p className="welcome-description">
                    Live health information for CloudForge application services.
                  </p>
                </div>
              </section>

              <section className="content-grid">
                {services.map((service) => {
                  const status =
                    service.name === 'Backend API'
                      ? apiHealth
                      : service.name === 'Cache layer'
                        ? redisHealth
                        : frontendHealth

                  return (
                    <div className="panel" key={service.name}>
                      <div className="panel-heading">
                        <div>
                          <div className="panel-kicker">APPLICATION SERVICE</div>
                          <h2>{service.name}</h2>
                        </div>
                        <span className={`subtle-badge ${status}`}>
                          {status === 'healthy'
                            ? 'HEALTHY'
                            : status === 'checking'
                              ? 'CHECKING'
                              : status === 'unavailable'
                                ? 'UNAVAILABLE'
                                : 'UNKNOWN'}
                        </span>
                      </div>

                      <p className="panel-description">{service.detail}</p>

                      <div className="service-row">
                        <div className="service-copy">
                          <strong>Endpoint port</strong>
                          <span>localhost:{service.port}</span>
                        </div>
                        <div className={`service-icon ${service.color}`}>
                          <Server size={19} />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </section>
            </section>
          )}
	  {active === 'Overview' && (
		  <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> CLOUD-NATIVE CONTROL PLANE</div>
              <h1>{active === 'Overview' ? <>Your platform, <span>in control.</span></> : active}</h1>
              <p className="welcome-description">
                {active === 'Overview'
                  ? 'A unified view of application health, delivery pipelines, and security posture.'
                  : `Explore your ${active.toLowerCase()} workspace and platform status.`}
              </p>
            </div>
            <button className="primary-button" onClick={() => setNotice(true)}>
            <Activity size={17} /> Platform status <span className="button-live-dot" />
            </button>
          </section>

	  {active === 'Overview' && (
          <>
	  <section className="status-banner">
  <div className="status-icon">
    <CheckCircle2 size={21} />
  </div>

  <div className="status-copy">
    <strong>
      {apiHealth === 'checking'
        ? 'Checking backend health…'
        : apiHealth === 'healthy'
          ? 'CloudForge API is healthy'
          : 'CloudForge API is unavailable'}
    </strong>

    <span>
      {redisHealth === 'healthy'
        ? 'Redis is connected and readiness checks are passing.'
        : redisHealth === 'checking'
          ? 'Checking Redis connectivity…'
          : 'Redis is unavailable or the API readiness check failed.'}
    </span>
  </div>

  <span className="status-pill">
    <span />
    {apiHealth === 'healthy' && redisHealth === 'healthy'
      ? 'API + REDIS READY'
      : apiHealth === 'checking' || redisHealth === 'checking'
        ? 'CHECKING'
        : 'DEGRADED'}
  </span>
</section>
<section className="metrics-grid">
  <MetricCard
    title="Kubernetes Nodes"
    value={kubernetesLoading ? '...' : kubernetesOverview?.summary?.readyNodes ?? '--'}
    change={
      kubernetesOverview
        ? `of ${kubernetesOverview.summary.nodes} nodes ready`
        : kubernetesError || 'Waiting for cluster'
    }
    icon={Cloud}
    tone="purple"
    trend="flat"
  />

  <MetricCard
    title="Running Pods"
    value={kubernetesLoading ? '...' : kubernetesOverview?.summary?.runningPods ?? '--'}
    change={
      kubernetesOverview
        ? `of ${kubernetesOverview.summary.pods} total pods`
        : kubernetesError || 'Waiting for cluster'
    }
    icon={Container}
    tone="blue"
    trend="flat"
  />

  <MetricCard
    title="Deployments"
    value={kubernetesLoading ? '...' : kubernetesOverview?.summary?.deployments ?? '--'}
    change="Kubernetes deployments"
    icon={GitBranch}
    tone="green"
    trend="flat"
  />

  <MetricCard
    title="Kubernetes Services"
    value={kubernetesLoading ? '...' : kubernetesOverview?.summary?.services ?? '--'}
    change="Cluster services"
    icon={Boxes}
    tone="orange"
    trend="flat"
  />
</section>
          <section className="content-grid">
            <div className="panel pipeline-panel">
              <div className="panel-heading">
                <div><div className="panel-kicker">DELIVERY</div><h2>CI/CD pipeline</h2></div>
                <span className="subtle-badge"><Clock3 size={13} /> Planned workflow</span>
              </div>
              <p className="panel-description">The delivery journey from source code to production.</p>
              <div className="pipeline-list">
                {pipeline.map(({ name, detail, icon: Icon }, index) => (
                  <div className="pipeline-step" key={name}>
                    <div className={`pipeline-icon step-${index}`}><Icon size={19} /></div>
                    <div className="pipeline-copy"><strong>{name}</strong><span>{detail}</span></div>
                    <span className="step-number">0{index + 1}</span>
                    {index < pipeline.length - 1 && <div className="pipeline-connector" />}
                  </div>
                ))}
              </div>
              <div className="pipeline-footer"><Zap size={15} /><span>Jenkins automation will be connected in a later milestone.</span></div>
            </div>

            <div className="panel services-panel">
              <div className="panel-heading">
                <div><div className="panel-kicker">RUNTIME</div><h2>Service architecture</h2></div>
                <span className="count-badge">03 components</span>
              </div>
              <p className="panel-description">The core building blocks of this platform.</p>
              <div className="service-list">
                {services.map((service) => (
                  <div className="service-row" key={service.name}>
                    <div className={`service-icon ${service.color}`}>
                      {service.name === 'Frontend' ? <LayoutDashboard size={19} /> : service.name === 'Backend API' ? <Server size={19} /> : <Boxes size={19} />}
                    </div>
                    <div className="service-copy"><strong>{service.name}</strong><span>{service.detail}</span></div>
                    <div className="service-port">:{service.port}</div>
                    <span className="planned-dot" title="Integration pending" />
                  </div>
                ))}
              </div>
              <div className="service-footer"><span className="legend-dot" /> Integration status will update after health checks are connected.</div>
            </div>
          </section>

          <section className="bottom-grid">
            <div className="panel security-panel">
              <div className="panel-heading">
                <div><div className="panel-kicker">DEVSECOPS</div><h2>Security posture</h2></div>
                <ShieldCheck size={20} className="heading-icon" />
              </div>
              <div className="security-score">
                <div className="score-ring"><div><strong>--</strong><span>REPORTS IN JENKINS</span></div></div>
                <div className="score-copy"><strong>Security reports available in Jenkins</strong><p>Review Trivy container scans, dependency audit results, and backend test reports from the CI pipeline.</p><p className="panel-description">
  Access Jenkins through an SSH tunnel to review the latest Trivy scans,
  dependency audit, and backend test reports.
</p></div>
              </div>
              <div className="security-tags">
                <span><LockKeyhole size={13} /> Dependency audit</span>
                <span><ShieldCheck size={13} /> Container scan</span>
              </div>            </div>

            <div className="panel roadmap-panel">
              <div className="panel-heading">
                <div><div className="panel-kicker">UP NEXT</div><h2>Build roadmap</h2></div>
                <span className="subtle-badge">Phase 01 / 06</span>
              </div>
              <div className="roadmap-item roadmap-current"><div className="roadmap-marker"><CheckCircle2 size={16} /></div><div><strong>Frontend foundation</strong><span>React application scaffold</span></div><span className="roadmap-state">IN PROGRESS</span></div>
              <div className="roadmap-item"><div className="roadmap-marker"><Server size={16} /></div><div><strong>API + Redis</strong><span>Health checks and caching</span></div><span className="roadmap-state pending">NEXT</span></div>
              <div className="roadmap-item"><div className="roadmap-marker"><Container size={16} /></div><div><strong>Container platform</strong><span>Docker and Compose</span></div><span className="roadmap-state pending">PLANNED</span></div>
              <div className="roadmap-item"><div className="roadmap-marker"><GitBranch size={16} /></div><div><strong>Secure delivery</strong><span>Jenkins and security gates</span></div><span className="roadmap-state pending">PLANNED</span></div>
            </div>
          </section>

          <footer className="footer"><div className="footer-brand"><Zap size={15} /> CloudForge <span>· DevSecOps portfolio project</span></div><div><span className="footer-dot" /> Local demo <span className="footer-divider">|</span> Built for secure delivery</div></footer>
	 </>
	 )}
        </div>
	)}
      </main>
    </div>
  )
}

function MetricCard({ title, value, change, icon: Icon, tone, trend }) {
  return (
    <div className="metric-card">
      <div className="metric-top"><div className={`metric-icon ${tone}`}><Icon size={19} /></div><ArrowUpRight size={16} className="metric-arrow" /></div>
      <div className="metric-value">{value}</div>
      <div className="metric-title">{title}</div>
      <div className={`metric-change ${trend === 'flat' ? 'neutral' : ''}`}>
        {trend === 'flat' ? <CircleDot size={13} /> : <ArrowDownRight size={13} />}
        {change}
      </div>
    </div>
  )
}

function ChevronMark() {
  return <span className="chevron-mark">⌄</span>
}

export default App
