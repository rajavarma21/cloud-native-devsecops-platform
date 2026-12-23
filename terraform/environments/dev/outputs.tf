output "aws_region" {
  description = "Configured AWS region"
  value       = var.aws_region
}

output "project_name" {
  description = "CloudForge project name"
  value       = var.project_name
}

output "environment" {
  description = "Configured deployment environment"
  value       = var.environment
}
output "vpc_id" {
  description = "CloudForge development VPC ID"
  value       = module.network.vpc_id
}

output "public_subnet_ids" {
  description = "CloudForge public subnet IDs"
  value       = module.network.public_subnet_ids
}
output "private_subnet_ids" {
  description = "IDs of the private subnets"
  value       = module.network.private_subnet_ids
}
output "internet_gateway_id" {
  description = "CloudForge Internet Gateway ID"
  value       = module.network.internet_gateway_id
}
output "ecr_repository_url" {
  description = "CloudForge ECR repository URL"
  value       = module.ecr.repository_url
}
output "jenkins_iam_role_arn" {
  description = "CloudForge Jenkins IAM role ARN"
  value       = module.iam.jenkins_role_arn
}

output "jenkins_instance_profile_name" {
  description = "CloudForge Jenkins EC2 instance profile"
  value       = module.iam.jenkins_instance_profile_name
}
output "eks_cluster_name" {
  description = "CloudForge EKS cluster name"
  value       = module.eks.cluster_name
}

output "eks_cluster_arn" {
  description = "CloudForge EKS cluster ARN"
  value       = module.eks.cluster_arn
}

output "eks_cluster_endpoint" {
  description = "CloudForge EKS Kubernetes API endpoint"
  value       = module.eks.cluster_endpoint
}

output "eks_node_group_arn" {
  description = "CloudForge EKS managed node group ARN"
  value       = module.eks.node_group_arn
}
