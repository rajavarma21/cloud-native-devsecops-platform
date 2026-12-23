variable "project_name" {
  description = "CloudForge project name"
  type        = string
}

variable "environment" {
  description = "Deployment environment"
  type        = string
}

variable "cluster_name" {
  description = "EKS cluster name"
  type        = string
}

variable "kubernetes_version" {
  description = "Kubernetes version for EKS"
  type        = string
}

variable "private_subnet_ids" {
  description = "Private subnet IDs for EKS worker nodes"
  type        = list(string)

  validation {
    condition     = length(var.private_subnet_ids) >= 2
    error_message = "EKS requires at least two private subnet IDs for this configuration."
  }
}

variable "node_instance_types" {
  description = "Approved EC2 instance types for CloudForge EKS worker nodes"
  type        = list(string)
  default     = ["m7i-flex.large"]

  validation {
    condition = (
      length(var.node_instance_types) > 0 &&
      length(distinct(var.node_instance_types)) == length(var.node_instance_types) &&
      alltrue([
        for instance_type in var.node_instance_types :
        contains([
          "t3.micro",
          "t3.small",
          "t4g.micro",
          "t4g.small",
          "t8i.micro",
          "t8i.small",
          "t9g.micro",
          "t9g.small",
          "c7i-flex.large",
          "m7i-flex.large"
        ], instance_type)
      ])
    )
    error_message = "Use unique EC2 instance types from the CloudForge approved instance type allowlist."
  }
}
variable "desired_size" {
  description = "Desired number of worker nodes"
  type        = number
  default     = 2

  validation {
    condition     = var.desired_size >= 1
    error_message = "Desired worker node count must be at least 1."
  }
}

variable "min_size" {
  description = "Minimum number of worker nodes"
  type        = number
  default     = 1

  validation {
    condition     = var.min_size >= 1
    error_message = "Minimum worker node count must be at least 1."
  }
}

variable "max_size" {
  description = "Maximum number of worker nodes"
  type        = number
  default     = 3

  validation {
    condition     = var.max_size >= 1
    error_message = "Maximum worker node count must be at least 1."
  }
}
variable "cluster_endpoint_public_access" {
  description = "Whether the EKS Kubernetes API endpoint is publicly accessible"
  type        = bool
  default     = false
}

variable "cluster_endpoint_public_access_cidrs" {
  description = "IPv4 CIDR ranges allowed to access the public EKS API endpoint"
  type        = list(string)
  default     = []

  validation {
    condition = alltrue([
      for cidr in var.cluster_endpoint_public_access_cidrs :
      can(cidrnetmask(cidr))
    ])
    error_message = "All public endpoint access ranges must be valid IPv4 CIDRs."
  }

  validation {
    condition = (
      !var.cluster_endpoint_public_access ||
      length(var.cluster_endpoint_public_access_cidrs) > 0
    )
    error_message = "Provide at least one approved CIDR when public endpoint access is enabled."
  }
}
variable "cluster_enabled_log_types" {
  description = "EKS control plane log types to enable"
  type        = list(string)

  default = [
    "api",
    "audit",
    "authenticator",
    "controllerManager",
    "scheduler"
  ]

  validation {
    condition = alltrue([
      for log_type in var.cluster_enabled_log_types :
      contains(
        ["api", "audit", "authenticator", "controllerManager", "scheduler"],
        log_type
      )
    ])
    error_message = "Unsupported EKS control plane log type."
  }
}
variable "admin_principal_arn" {
  description = "IAM user or role ARN authorized to administer the EKS cluster"
  type        = string

  validation {
    condition     = can(regex("^arn:aws:iam::[0-9]{12}:(user|role)/", var.admin_principal_arn))
    error_message = "Provide a valid IAM user or role ARN."
  }
}
