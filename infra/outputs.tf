output "repository_url" {
  description = "URL of the GitHub repository created by Terraform."
  value       = github_repository.project.html_url
}

output "pages_url" {
  description = "Public GitHub Pages URL for the website."
  value       = github_repository_pages.site.html_url
}

output "repository_name" {
  description = "Repository name."
  value       = github_repository.project.name
}
