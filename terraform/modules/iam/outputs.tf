output "jenkins_role_arn" {
  description = "ARN of the Jenkins IAM role"
  value       = aws_iam_role.jenkins.arn
}

output "jenkins_instance_profile_name" {
  description = "Name of the Jenkins EC2 instance profile"
  value       = aws_iam_instance_profile.jenkins.name
}

output "jenkins_ecr_policy_arn" {
  description = "ARN of the Jenkins ECR access policy"
  value       = aws_iam_policy.jenkins_ecr.arn
}
