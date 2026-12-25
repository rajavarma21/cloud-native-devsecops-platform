terraform {
  required_version = ">= 1.6.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.0, < 7.0"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}
module "network" {
  source = "../../modules/network"

  project_name     = var.project_name
  environment      = var.environment
  cluster_name     = "${var.project_name}-${var.environment}-eks"
  nat_gateway_mode = "single"
  aws_region       = var.aws_region
  vpc_cidr         = "10.0.0.0/16"

  public_subnet_cidrs = [
    "10.0.1.0/24",
    "10.0.2.0/24"
  ]
  private_subnet_cidrs = [
    "10.0.11.0/24",
    "10.0.12.0/24"
  ]
  availability_zones = [
    "ap-southeast-2a",
    "ap-southeast-2b"
  ]
}
module "ecr" {
  source = "../../modules/ecr"

  project_name = var.project_name
  environment  = var.environment
}
module "iam" {
  source = "../../modules/iam"

  project_name = var.project_name
  environment  = var.environment

  ecr_repository_arn = module.ecr.repository_arn
}
# ---------------------------------------------------------
# EKS CLUSTER MODULE
# ---------------------------------------------------------

module "eks" {
  source              = "../../modules/eks"
  admin_principal_arn = var.admin_principal_arn
  project_name        = var.project_name
  environment         = var.environment
  cluster_name        = "${var.project_name}-${var.environment}-eks"
  kubernetes_version  = "1.37"

  private_subnet_ids = module.network.private_subnet_ids

  node_instance_types = ["m7i-flex.large"]

  min_size     = 1
  desired_size = 1
  max_size     = 2

  # Both private and restricted public API endpoint access are enabled.
  cluster_endpoint_public_access = true
  cluster_endpoint_public_access_cidrs = [
    "116.73.122.66/32",
    "115.97.71.123/32"
  ]
  # Enable only selected logs initially.
  cluster_enabled_log_types = [
    "api",
    "audit",
    "authenticator"
  ]
}
