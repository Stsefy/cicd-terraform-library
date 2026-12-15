terraform {
  required_version = ">= 1.5.0"

  required_providers {
    github = {
      source  = "integrations/github"
      version = "~> 6.0"
    }
  }
}

provider "github" {
  owner = var.github_owner
}

# Terraform creates the GitHub repository used by this project.
resource "github_repository" "project" {
  name                   = var.repository_name
  description            = "Учебный проект: электронная библиотека с CI/CD и Terraform"
  visibility             = "public"
  auto_init              = true
  has_issues             = true
  delete_branch_on_merge = true

  lifecycle {
    prevent_destroy = true
  }
}

# Pages is switched to the GitHub Actions publishing mode.
resource "github_repository_pages" "site" {
  repository = github_repository.project.name
  build_type = "workflow"
}
