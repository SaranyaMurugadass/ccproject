variable "resource_group" {
  description = "Name of the resource group"
  default     = "rg-realestate-portal-tf"
}

variable "location" {
  description = "Azure region"
  default     = "centralindia"
}

variable "app_name" {
  description = "Name of the web app"
  default     = "realestate-portal-tf"
}

variable "sql_admin_password" {
  description = "Password for SQL Server admin"
  type        = string
  sensitive   = true
}

variable "environment" {
  description = "Deployment environment"
  default     = "dev"
}