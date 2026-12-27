pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        AWS_REGION = 'ap-southeast-2'
        AWS_ACCOUNT_ID = '821224640841'
        ECR_REPOSITORY = 'cloudforge-dev'
        EKS_CLUSTER = 'cloudforge-dev-eks'
        K8S_NAMESPACE = 'cloudforge'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Prepare Reports') {
            steps {
                sh 'mkdir -p reports'
            }
        }

        stage('Validate Docker Compose') {
            steps {
                sh '''
                    GRAFANA_ADMIN_USER=ci-validation \
                    GRAFANA_ADMIN_PASSWORD=ci-validation-only \
                    JENKINS_URL=http://jenkins.invalid \
                    JENKINS_USER=ci-validation \
                    JENKINS_API_TOKEN=ci-validation-only \
                    docker compose config > /dev/null
                '''
            }
        }

        stage('Backend Tests') {
            steps {
                dir('application/backend') {
                    withEnv(['REDIS_URL=redis://ci-redis:6379']) {
                        sh 'npm ci'
                        sh '''
                            npm test -- \
                              --test-reporter=junit \
                              --test-reporter-destination=../../reports/backend-junit.xml
                        '''
                    }
                }
            }
        }

        stage('Dependency Audit') {
            steps {
                dir('application/backend') {
                    sh 'npm audit --audit-level=high'
                }
            }
        }

        stage('Frontend CI Validation') {
            steps {
                dir('application/frontend') {
                    sh 'npm ci'
                    sh 'npm run lint'
                    sh 'npm run build'
                    sh 'npm audit --audit-level=high'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                script {
                    env.IMAGE_TAG = env.GIT_COMMIT.take(7)
                    env.ECR_REGISTRY = "${env.AWS_ACCOUNT_ID}.dkr.ecr.${env.AWS_REGION}.amazonaws.com"
                    env.BACKEND_IMAGE = "${env.ECR_REGISTRY}/${env.ECR_REPOSITORY}:backend-${env.IMAGE_TAG}"
                    env.FRONTEND_IMAGE = "${env.ECR_REGISTRY}/${env.ECR_REPOSITORY}:frontend-${env.IMAGE_TAG}"
                }

                sh 'docker build --pull -t cloudforge-backend:ci ./application/backend'
                sh 'docker build --pull -t cloudforge-frontend:ci ./application/frontend'
            }
        }

        stage('Container Image Security Scan') {
            steps {
                sh '''
                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      -v cloudforge-trivy-cache:/root/.cache/ \
                      -v cloud-native-devsecops-platform_jenkins-home:/jenkins-home \
                      aquasec/trivy:latest image \
                      --scanners vuln \
                      --severity HIGH,CRITICAL \
                      --format json \
                      --output "/jenkins-home/workspace/CloudForge-CI/reports/trivy-backend.json" \
                      --exit-code 1 \
                      cloudforge-backend:ci
                '''

                sh '''
                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      -v cloudforge-trivy-cache:/root/.cache/ \
                      -v cloud-native-devsecops-platform_jenkins-home:/jenkins-home \
                      aquasec/trivy:latest image \
                      --scanners vuln \
                      --severity HIGH,CRITICAL \
                      --format json \
                      --output "/jenkins-home/workspace/CloudForge-CI/reports/trivy-frontend.json" \
                      --exit-code 1 \
                      cloudforge-frontend:ci
                '''
            }
        }

        stage('Push Images to ECR') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'cloudforge-aws-credentials',
                        usernameVariable: 'AWS_ACCESS_KEY_ID',
                        passwordVariable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x
                        export AWS_DEFAULT_REGION="$AWS_REGION"

                        aws sts get-caller-identity \
                          --query '[Account,Arn]' \
                          --output text

                        aws ecr get-login-password --region "$AWS_REGION" |
                          docker login \
                            --username AWS \
                            --password-stdin "$ECR_REGISTRY"

                        docker tag cloudforge-backend:ci "$BACKEND_IMAGE"
                        docker tag cloudforge-frontend:ci "$FRONTEND_IMAGE"

                        docker push "$BACKEND_IMAGE"
                        docker push "$FRONTEND_IMAGE"

                        docker logout "$ECR_REGISTRY"
                    '''
                }
            }
        }

        stage('Deploy to EKS') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'cloudforge-aws-credentials',
                        usernameVariable: 'AWS_ACCESS_KEY_ID',
                        passwordVariable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x
                        export AWS_DEFAULT_REGION="$AWS_REGION"

                        aws eks update-kubeconfig \
                          --region "$AWS_REGION" \
                          --name "$EKS_CLUSTER"

                        kubectl set image deployment/backend \
                          backend="$BACKEND_IMAGE" \
                          -n "$K8S_NAMESPACE"

                        kubectl set image deployment/frontend \
                          frontend="$FRONTEND_IMAGE" \
                          -n "$K8S_NAMESPACE"

                        kubectl rollout status deployment/backend \
                          -n "$K8S_NAMESPACE" \
                          --timeout=300s

                        kubectl rollout status deployment/frontend \
                          -n "$K8S_NAMESPACE" \
                          --timeout=300s

                        kubectl get deployments backend frontend \
                          -n "$K8S_NAMESPACE"
                    '''
                }
            }
        }
    }

    post {
        always {
            script {
                if (fileExists('reports/backend-junit.xml')) {
                    junit testResults: 'reports/backend-junit.xml',
                          allowEmptyResults: true
                }

                archiveArtifacts artifacts: 'reports/**',
                                 allowEmptyArchive: true,
                                 fingerprint: true
            }

            echo 'CI/CD pipeline finished.'
        }

        success {
            echo 'CloudForge CI/CD pipeline completed successfully.'
        }

        failure {
            echo 'CloudForge CI/CD pipeline failed. Review stage logs and archived reports.'
        }
    }
}
