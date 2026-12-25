# CloudForge — Cloud-Native DevSecOps Platform

A production-oriented DevSecOps portfolio project demonstrating containerized application development, automated CI/CD, security scanning, infrastructure monitoring, and cloud deployment architecture.

**Project:** CloudForge
**Repository:** [cloud-native-devsecops-platform](https://github.com/rajavarma21/cloud-native-devsecops-platform)
**Status:** CloudForge runs on AWS EC2 using Docker Compose and has an operational Amazon EKS environment. Jenkins CI, Amazon ECR, Prometheus and Grafana monitoring are implemented. Terraform validates successfully against the existing AWS infrastructure.
---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Key Features](#key-features)
5. [AWS Deployment](#aws-deployment)
6. [Screenshots and Evidence](#screenshots-and-evidence)
7. [Prerequisites](#prerequisites)
8. [Local Setup](#local-setup)
9. [Application Endpoints](#application-endpoints)
10. [Monitoring and Observability](#monitoring-and-observability)
11. [CI/CD Pipeline](#cicd-pipeline)
12. [DevSecOps and Security](#devsecops-and-security)
13. [Repository Structure](#repository-structure)
14. [Troubleshooting](#troubleshooting)
15. [Future Enhancements](#future-enhancements)
16. [Skills Demonstrated](#skills-demonstrated)

---

## Project Overview

CloudForge is a cloud-native DevSecOps platform designed to demonstrate how modern applications can be developed, containerized, tested, secured, monitored and prepared for cloud deployment.

The application consists of:

- React frontend for the application dashboard.
- Node.js and Express backend API.
- Redis for application data and counter management.
- Docker and Docker Compose for container orchestration.
- Jenkins for continuous integration.
- npm audit for dependency vulnerability analysis.
- Trivy for container image security scanning.
- Prometheus for metrics collection.
- Grafana for monitoring dashboards.

The project follows DevSecOps principles by incorporating automated testing, security validation and observability into the application lifecycle.

**Current implementation:**

- Local development using Docker Compose.
- AWS EC2 deployment using Docker Compose.
- Amazon ECR repository for container image storage.
- Jenkins CI pipeline with backend tests, frontend lint/build/audit, Docker builds and Trivy scans.
- Terraform-managed AWS networking, IAM, ECR and EKS configuration.
- Amazon EKS workloads for the frontend, backend and Redis.
- Prometheus metrics collection and Grafana dashboards, including EKS backend monitoring.
- Backend readiness and Redis connectivity verification.

**Deployment scope:** The Jenkins pipeline currently performs CI validation, image builds and security scans. Automated ECR publishing and EKS deployment from Jenkins remain future enhancements.

**Future enhancements:**

- Automated Jenkins-to-AWS ECR publishing and EKS deployment.
- Expanded Kubernetes deployment verification and operational automation.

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

        GitHub --> Jenkins
        Jenkins --> Tests
        Tests --> Audit
        Audit --> Build
        Build --> Trivy
        Trivy --> Reports
    end
```

### Application flow

1. Users access the React frontend.
2. The frontend communicates with the Express backend.
3. The backend uses Redis for counter operations.
4. Backend health and readiness endpoints provide service checks.
5. Prometheus scrapes backend metrics through `/metrics`.
6. Grafana uses Prometheus as its metrics datasource.

### CI/CD flow

1. Developer pushes source code to GitHub.
2. Jenkins checks out the repository.
3. Docker Compose configuration is validated.
4. Backend tests execute.
5. npm audit checks dependencies.
6. Docker images are built.
7. Trivy scans container images.
8. JUnit and Trivy reports are published or archived.

---

## AWS Deployment

CloudForge is deployed on an Amazon EC2 instance in the AWS Sydney region (`ap-southeast-2`).

### Deployed architecture

```mermaid
flowchart TB
    User[User Browser] -->|HTTP :8080| EC2

    subgraph AWS["AWS - ap-southeast-2"]
        EC2["EC2 Instance - Amazon Linux 2023"]

        ECR["Amazon ECR - devsecops-app"]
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
## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Database / Cache | Redis |
| Containerization | Docker |
| Container orchestration | Docker Compose, Kubernetes, Amazon EKS |
| CI/CD | Jenkins |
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

### CI/CD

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

### CI/CD reports and test evidence

| Screenshot | Evidence |
|---|---|
| ![Pipeline reports](docs/screenshots/09-jenkins-pipeline-reports-success.png) | Pipeline report generation |
| ![Backend tests](docs/screenshots/10-jenkins-backend-test-results.png) | Backend test results |
| ![Build artifacts](docs/screenshots/11-jenkins-build-artifacts.png) | Archived CI artifacts |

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

## Prerequisites

Install the following tools:

- Git
- Docker Engine
- Docker Compose plugin
- Node.js and npm (for running backend tests locally)
- A web browser

The commands below assume Linux or WSL.

---

## Local Setup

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

The `.env` file is excluded from Git. Never commit actual credentials.

### 3. Validate Docker Compose

```bash
docker compose config --quiet
```

### 4. Start the application and monitoring stack

```bash
docker compose up -d --build
```

Check the services:

```bash
docker compose ps
```

### 5. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:5001 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

Grafana login credentials are configured in the local `.env` file.

### 6. Verify backend health

```bash
curl -i http://localhost:5001/health

curl -i http://localhost:5001/health/ready
```

### 7. Verify Redis counter

```bash
curl -X POST http://localhost:5001/api/counter/increment
```

Repeat the request to verify that the counter increments.

### 8. Verify Prometheus

```bash
curl http://localhost:9090/-/healthy
```

Check the Prometheus targets:

```bash
curl -s 'http://localhost:9090/api/v1/targets'
```

The `cloudforge-backend` target should report `up`.

### 9. Verify Grafana

```bash
curl http://localhost:3000/api/health
```

Expected response includes:

```json
{
  "database": "ok"
}
```

---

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

## CI/CD Pipeline

The project uses Jenkins to automate application validation and security checks.

### Pipeline stages

| Stage | Description |
|---|---|
| Checkout | Retrieves source from GitHub |
| Prepare Reports | Creates report directories |
| Compose Validation | Validates Docker Compose |
| Backend Tests | Installs backend dependencies and executes automated tests |
| Dependency Audit | Audits backend npm dependencies |
| Frontend CI Validation | Runs frontend npm ci, ESLint, production build and npm audit |
| Docker Build | Builds frontend and backend images |
| Trivy Scan | Scans container images |
| Reporting | Publishes JUnit and archives reports |

### Jenkins reports

Expected build artifacts include:

```text
reports/
├── backend-junit.xml
├── trivy-backend.json
└── trivy-frontend.json
```

The reports are available from Jenkins builds when generated and successfully archived.

### Starting Jenkins

Jenkins uses a separate Compose file:

```bash
export DOCKER_GID="$(stat -c '%g' /var/run/docker.sock)"

docker compose -f docker-compose.jenkins.yml up -d --build
```

Jenkins URL:

http://localhost:8081

**Security note:** Mounting the host Docker socket grants powerful access to the Docker host. This configuration is intended for local development and should not be exposed publicly without appropriate security controls.

---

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

## Future Enhancements

The following enhancements are planned or in progress:

- [x] AWS EC2 application deployment using Docker Compose.
- [x] Amazon ECR repository creation.
- [x] Prometheus and Grafana monitoring deployment.
- [x] AWS deployment verification and documentation.
- [x] Implement Terraform modules for AWS networking, IAM, ECR and EKS.
- [x] Provision and verify the Amazon EKS environment.
- [x] Deploy and verify CloudForge application workloads on EKS.
- [ ] Integrate Jenkins with automated ECR publishing and EKS deployment.
- [x] Configure CloudWatch backend log collection with 30-day retention.
- [x] Collect EC2 CPU, memory and root disk utilization metrics.
- [x] Configure CloudWatch CPU, memory and disk alarms with SNS email notifications.
- [ ] Improve Prometheus alerting and infrastructure monitoring.
- [ ] Review container image version pinning and security.
- [ ] Document AWS cost controls and resource cleanup.


---

## Skills Demonstrated

- Docker and Docker Compose.
- Jenkins CI/CD pipeline development.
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
