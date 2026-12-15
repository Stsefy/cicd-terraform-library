variable "github_owner" {
  description = "GitHub username or organization that owns the repository."
  type        = string
}

variable "repository_name" {
  description = "Name for the new GitHub repository. Must be available under github_owner."
  type        = string
  default     = "cicd-terraform-library"
}
