variable "project_name" {
  description = "CloudForge project name"
  type        = string

  validation {
    condition     = length(trimspace(var.project_name)) > 0
    error_message = "Project name must not be empty."
  }
}

variable "environment" {
  description = "Deployment environment"
  type        = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "ecr_repository_arn" {
  description = "ARN of the ECR repository Jenkins can access"
  type        = string

  validation {
    condition     = can(regex("^arn:[^:]+:ecr:[^:]+:[0-9]{12}:repository/.+", var.ecr_repository_arn))
    error_message = "Provide a valid ECR repository ARN."
  }
}
