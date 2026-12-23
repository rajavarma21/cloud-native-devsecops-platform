variable "aws_region" {
  description = "AWS region for CloudForge infrastructure"
  type        = string
  default     = "ap-southeast-2"
}

variable "project_name" {
  description = "Name of the CloudForge project"
  type        = string
  default     = "cloudforge"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "dev"
}
