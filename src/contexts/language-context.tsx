"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'

type Language = 'en' | 'fr'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string, params?: Record<string, string>) => string
}

type TranslationKey = 
  | 'settings'
  | 'select_language'
  | 'search_language'
  | 'no_language_found'
  | 'light_mode'
  | 'dark_mode'
  | 'system_theme'
  | 'dashboard'
  | 'profile'
  | 'help_documentation'
  | 'add_visualization'
  | 'edit_visualization'
  | 'delete_visualization'
  | 'copy_link'
  | 'visualization_added'
  | 'visualization_created'
  | 'visualization_deleted'
  | 'visualization_updated'
  | 'link_copied'
  | 'link_copied_title'
  | 'link_copied_description'
  | 'chart_types'
  | 'bar_charts'
  | 'line_charts'
  | 'pie_charts'
  | 'tables'
  | 'data_tables'
  | 'multiples_datatables'
  | 'basic_bar'
  | 'stacked_bar'
  | 'grouped_bar'
  | 'horizontal_bar'
  | 'basic_line'
  | 'area_line'
  | 'stacked_area'
  | 'basic_pie'
  | 'donut'
  | 'nested_pie'
  | 'language'
  | 'visualizations'
  | 'create_visualization'
  | 'visualization_name'
  | 'visualization_type'
  | 'save'
  | 'cancel'
  | 'delete'
  | 'edit'
  | 'confirm'
  | 'are_you_sure'
  | 'delete_visualization_confirm'
  | 'loading'
  | 'error'
  | 'success'
  | 'add_visualization_description'
  | 'edit_visualization_description'
  | 'add'
  | 'visualization_added_title'
  | 'visualization_deleted_title'
  | 'visualization_updated_title'
  | 'visualization_deleted_confirm'
  | 'add_visualization_button_tooltip'
  | 'edit_order_tooltip'
  | 'done_editing_tooltip'
  | 'social_connections'
  | 'social_connections_description'
  | 'connect_github_description'
  | 'connect_google_description'
  | 'connect'
  | 'delete_account'
  | 'delete_account_description'
  | 'password_change_success'
  | 'password_too_short'
  | 'incorrect_current_password'
  | 'account_settings_title'
  | 'account_settings_description'
  | 'profile_picture_title'
  | 'user_avatar_alt'
  | 'upload_new_picture_button'
  | 'delete_picture_button'
  | 'image_upload_requirements'
  | 'full_name_title'
  | 'first_name_label'
  | 'last_name_label'
  | 'full_name_update_success'
  | 'save_changes_button'
  | 'contact_email_title'
  | 'contact_email_description'
  | 'email_label'
  | 'change_email_button'
  | 'password_title'
  | 'password_description'
  | 'current_password_label'
  | 'toggle_password_visibility'
  | 'new_password_label'
  | 'update_password_button'
  | 'two_factor_auth_title'
  | 'two_factor_auth_description'
  | '2fa_status_label'
  | '2fa_currently_disabled'
  | '2fa_coming_soon'
  | '2fa_enable_instructions'
  | 'connected_devices_title'
  | 'connected_devices_description'
  | 'current_session_label'
  | 'current_session_details'
  | 'logout_current_session_success'
  | 'logout_button'
  | 'other_sessions_label'
  | 'no_other_sessions'
  | 'logout_all_sessions_success'
  | 'logout_all_button'
  | 'delete_account_title'
  | 'delete_account_warning'
  | 'account_deletion_coming_soon'
  | 'change_email_dialog_title'
  | 'verify_email_dialog_title'
  | 'change_email_dialog_description'
  | 'verify_email_dialog_description'
  | 'new_email_label'
  | 'confirm_new_email_label'
  | 'otp_sent_success'
  | 'emails_do_not_match_or_invalid'
  | 'next_button'
  | 'email_change_success'
  | 'invalid_otp'
  | 'verify_change_button'
  | 'loading_billing_information'
  | 'billing_title'
  | 'billing_description'
  | 'free_plan_title'
  | 'free_plan_description'
  | 'per_month'
  | 'upgrade_button'
  | 'choose_your_plan_title'
  | 'choose_your_plan_description'
  | 'monthly_billing'
  | 'yearly_billing'
  | 'two_months_free'
  | 'free_badge'
  | 'per_year'
  | 'free_plan_feature_1'
  | 'free_plan_feature_2'
  | 'free_plan_feature_3'
  | 'current_plan_button'
  | 'most_popular_badge'
  | 'pro_plan_title'
  | 'pro_badge'
  | 'pro_plan_feature_1'
  | 'pro_plan_feature_2'
  | 'pro_plan_feature_3'
  | 'pro_plan_feature_4'
  | 'pro_plan_feature_5'
  | 'pro_plan_feature_6'
  | 'upgrade_plan_button'
  | 'team_plan_title'
  | 'team_badge'
  | 'team_plan_feature_1'
  | 'team_plan_feature_2'
  | 'team_plan_feature_3'
  | 'team_plan_feature_4'
  | 'team_plan_feature_5'
  | 'team_plan_feature_6'
  | 'company_plan_title'
  | 'company_badge'
  | 'custom_pricing'
  | 'company_plan_feature_1'
  | 'company_plan_feature_2'
  | 'company_plan_feature_3'
  | 'company_plan_feature_4'
  | 'contact_us_button'
  | 'payment_method_title'
  | 'no_payment_method_added'
  | 'add_payment_method_button'
  | 'invoice_history_title'
  | 'invoice_column_title'
  | 'date_column_title'
  | 'status_column_title'
  | 'amount_column_title'
  | 'plan_column_title'
  | 'actions_column_title'
  | 'status_paid'
  | 'status_unpaid'
  | 'free_plan'
  | 'pro_plan'
  | 'avatar_update_success'
  | 'avatar_update_cancelled'
  | 'file_must_be_image_error'
  | 'image_size_limit_error'
  | 'avatar_delete_success'
  | 'save_button'
  | 'cancel_button'
  | 'start_free_trial_message'
  | 'plan_features_title'
  | 'current_language_button'
  | 'select_language_button'
  | 'projects'
  | 'projects_description'
  | 'create_new_project'
  | 'create_new_project_description'
  | 'project_name_required'
  | 'project_added_successfully'
  | 'project_updated_successfully'
  | 'project_deleted_successfully'
  | 'edit_project'
  | 'edit_project_description'
  | 'search_projects'
  | 'sort_by'
  | 'sort_by_name'
  | 'sort_by_date'
  | 'sort_by_favorite'
  | 'last_modified'
  | 'name'
  | 'description'
  | 'create_project'
  | 'filter_by_status'
  | 'all_statuses'
  | 'active'
  | 'archived'
  | 'change_status'
  | 'set_active'
  | 'set_archived'
  | 'project_status_updated'
  | 'project_deleted'
  | 'project_updated'
  | 'project_created'
  | 'project_favorited'
  | 'project_unfavorited'
  | 'archive'
  | 'activate'
  | 'project_archived'
  | 'project_activated'
  | 'no_projects_yet'
  | 'start_by_creating_one'
  | 'confirm_delete_project'
  | 'confirm_delete_project_description'
  | 'account'
  | 'billing'
  | 'plans'
  | 'members'
  | 'notifications'
  | 'api'
  | 'welcome'
  | 'notification_settings_title'
  | 'notification_settings_description'
  | 'email_notifications'
  | 'push_notifications'
  | 'notification_preferences_saved'
  | 'notification_preferences_saved_desc'
  | 'email_notifications_enabled'
  | 'email_notifications_disabled'
  | 'push_notifications_enabled'
  | 'push_notifications_disabled'
  | 'saving'
  | 'email_notifications_desc'
  | 'push_notifications_desc'
  | 'security_notifications'
  | 'security_notifications_desc'
  | 'security_notifications_enabled'
  | 'security_notifications_disabled'
  | 'reset_to_default'
  | 'last_saved_at'
  | 'notification_preferences_reset'
  | 'database_connections'
  | 'type'
  | 'host'
  | 'port'
  | 'user'
  | 'password'
  | 'db_name'
  | 'add_database'
  | 'remove'
  | 'at_least_one_database_required'
  | 'delete_project'
  | 'continue_with_google'
  | 'continue_with_github'
  | 'login'
  | 'register'
  | 'create_account'
  | 'or'
  | 'welcome_back'
  | 'login_with_oauth'
  | 'or_continue_with'
  | 'sign_up'
  | 'already_have_account'
  | 'multi_db_widget_config_title'
  | 'multi_db_widget_help_title'
  | 'multi_db_widget_help_1'
  | 'multi_db_widget_help_2'
  | 'multi_db_widget_no_compatible_tables'
  | 'multi_db_widget_select_tables'
  | 'multi_db_widget_tables_help'
  | 'multi_db_widget_title'
  | 'multi_db_widget_description'
  | 'multi_db_widget_configure_help'
  | 'multi_db_widget_loading'
  | 'multi_db_widget_error'
  | 'multi_db_widget_no_data'
  | 'multi_db_widget_search_placeholder'
  | 'connections'
  | 'schemas'
  | 'widgets'
  | 'public'
  | 'private'
  | 'no_description'

interface Translations {
  [key: string]: string
}

const translations: Record<Language, Translations> = {
  en: {
    // Common
    'settings': 'Settings',
    'select_language': 'Select language...',
    'search_language': 'Search language...',
    'no_language_found': 'No language found.',
    'light_mode': 'Light Mode',
    'dark_mode': 'Dark Mode',
    'system_theme': 'System Theme',
    'dashboard': 'Dashboard',
    'profile': 'Profile',
    'help_documentation': 'Help & Documentation',
    'language': 'Language',
    
    // Visualizations
    'visualizations': 'Visualizations',
    'add_visualization': 'Add New Visualization',
    'edit_visualization': 'Edit Visualization',
    'delete_visualization': 'Delete Visualization',
    'copy_link': 'Copy Link',
    'visualization_added': 'Visualization added successfully',
    'visualization_created': 'The visualization "{name}" has been created.',
    'visualization_deleted': 'The visualization "{name}" has been deleted.',
    'visualization_updated': 'The visualization "{name}" has been renamed to "{newName}".',
    'link_copied': 'Link copied',
    'link_copied_title': 'Link Copied',
    'link_copied_description': 'The link for "{name}" has been copied to clipboard.',
    'create_visualization': 'Create Visualization',
    'visualization_name': 'Name',
    'visualization_type': 'Icon',
    'delete_visualization_confirm': 'Are you sure you want to delete {name}? This action cannot be undone.',
    'visualization_added_title': 'Visualization Added',
    'visualization_deleted_title': 'Visualization Deleted',
    'visualization_updated_title': 'Visualization Updated',
    'visualization_deleted_confirm': 'Are you sure you want to delete {name}? This action cannot be undone.',
    'add_visualization_button_tooltip': 'Add Visualization',
    
    // Chart Types
    'chart_types': 'Chart Types',
    'bar_charts': 'Bar Charts',
    'line_charts': 'Line Charts',
    'pie_charts': 'Pie Charts',
    'tables': 'Tables',
    'data_tables': 'Data Tables',
    'multiples_datatables': 'Multiples Datatables',
    'basic_bar': 'Basic Bar',
    'stacked_bar': 'Stacked Bar',
    'grouped_bar': 'Grouped Bar',
    'horizontal_bar': 'Horizontal Bar',
    'basic_line': 'Basic Line',
    'area_line': 'Area Line',
    'stacked_area': 'Stacked Area',
    'basic_pie': 'Basic Pie',
    'donut': 'Donut',
    'nested_pie': 'Nested Pie',

    // Actions
    'save': 'Save',
    'cancel': 'Cancel',
    'delete': 'Delete',
    'edit': 'Edit',
    'confirm': 'Confirm',
    'are_you_sure': 'Are you sure?',
    'add': 'Add',
    'save_changes_button': 'Save changes',
    'logout_button': 'Logout',
    'logout_all_button': 'Logout All',
    'delete_account_button': 'Delete Account',
    'next_button': 'Next',
    'verify_change_button': 'Verify & Change',

    // Status
    'loading': 'Loading...',
    'error': 'Error',
    'success': 'Success',

    // Visualization dialogs
    'add_visualization_description': 'Create a new visualization',
    'edit_visualization_description': 'Edit the details of your visualization.',

    // Edit Mode
    'edit_order_tooltip': 'Edit Order',
    'done_editing_tooltip': 'Done Editing',

    // Social Connections
    'social_connections': 'Social Connections',
    'social_connections_description': 'Manage your social account connections.',
    'connect_github_description': 'Connect your GitHub account to import repositories and manage projects.',
    'connect_google_description': 'Connect your Google account to access Google Drive and other services.',
    'connect': 'Connect',

    // Account Section
    'password_change_success': 'Password changed successfully!',
    'password_too_short': 'New password must be at least 6 characters long.',
    'incorrect_current_password': 'Incorrect current password.',
    'account_settings_title': 'Account',
    'account_settings_description': 'Manage your account settings and preferences.',
    'profile_picture_title': 'Profile picture',
    'user_avatar_alt': 'User Avatar',
    'upload_new_picture_button': 'Upload new picture',
    'delete_picture_button': 'Delete',
    'image_upload_requirements': 'PNG, JPEG under 15MB',
    'full_name_title': 'Full name',
    'first_name_label': 'First name',
    'last_name_label': 'Last name',
    'full_name_update_success': 'Full name updated successfully!',
    'contact_email_title': 'Contact email',
    'contact_email_description': 'Manage your accounts email address for the invoices.',
    'email_label': 'Email',
    'change_email_button': 'Change Email',
    'password_title': 'Password',
    'password_description': 'Modify your current password.',
    'current_password_label': 'Current password',
    'toggle_password_visibility': 'Toggle password visibility',
    'new_password_label': 'New password',
    'update_password_button': 'Update password',
    'two_factor_auth_title': 'Two-factor authentication (2FA)',
    'two_factor_auth_description': 'Add an additional layer of security to your account.',
    '2fa_status_label': 'Status',
    '2fa_currently_disabled': '2FA is currently disabled.',
    '2fa_coming_soon': '2FA coming soon!',
    '2fa_enable_instructions': 'To enable 2FA, you will need an authenticator app (e.g., Google Authenticator, Authy).',
    'connected_devices_title': 'Connected devices',
    'connected_devices_description': 'Manage your active sessions and devices.',
    'current_session_label': 'Current session',
    'current_session_details': 'Logged in from Chrome on Windows.',
    'logout_current_session_success': 'Logged out from current session.',
    'other_sessions_label': 'Other sessions',
    'no_other_sessions': 'No other active sessions.',
    'logout_all_sessions_success': 'Logged out from all other sessions.',
    'delete_account_title': 'Delete account',
    'delete_account_description': 'Permanently delete your account and all of your data.',
    'delete_account_warning': 'Deleting your account is irreversible. All your data will be permanently removed.',
    'account_deletion_coming_soon': 'Account deletion coming soon!',
    'change_email_dialog_title': 'Change Email',
    'verify_email_dialog_title': 'Verify Email',
    'change_email_dialog_description': 'Enter your new email address.',
    'verify_email_dialog_description': 'Enter the OTP sent to your new email address.',
    'new_email_label': 'New Email',
    'confirm_new_email_label': 'Confirm New Email',
    'otp_sent_success': 'OTP sent to your new email.',
    'emails_do_not_match_or_invalid': 'Emails do not match or are invalid.',
    'email_change_success': 'Email changed successfully!',
    'invalid_otp': 'Invalid OTP.',

    // Billing Section
    'loading_billing_information': 'Loading billing information...',
    'billing_title': 'Billing',
    'billing_description': 'Manage your subscription and billing details.',
    'free_plan_title': 'Free Plan',
    'free_plan_description': 'Free for individual use with core visualization features. Import up to 1GB of data, 5 visualizations, and 1 database connection.',
    'per_month': '/ month',
    'upgrade_button': 'Upgrade',
    'choose_your_plan_title': 'Choose Your Plan',
    'choose_your_plan_description': 'Find the perfect plan to power your data visualization journey.',
    'monthly_billing': 'Monthly',
    'yearly_billing': 'Yearly',
    'two_months_free': '2 months free',
    'free_badge': 'FREE',
    'per_year': '/ year',
    'free_plan_feature_1': '1 project, 1 database',
    'free_plan_feature_2': '1 GB of data',
    'free_plan_feature_3': 'Basic charts',
    'current_plan_button': 'Current Plan',
    'most_popular_badge': 'Most Popular',
    'pro_plan_title': 'Pro Plan',
    'pro_badge': 'PRO',
    'pro_plan_feature_1': '10 projects, 3 database connections',
    'pro_plan_feature_2': '5 GB of data',
    'pro_plan_feature_3': 'Advanced charts (donut, radar, heatmaps)',
    'pro_plan_feature_4': 'Cloud backup',
    'pro_plan_feature_5': '1 guest collaboration',
    'pro_plan_feature_6': 'Priority support',
    'upgrade_plan_button': 'Upgrade Plan',
    'team_plan_title': 'Team Plan',
    'team_badge': 'TEAM',
    'team_plan_feature_1': 'Unlimited projects, 10 database connections',
    'team_plan_feature_2': '20 GB of data',
    'team_plan_feature_3': 'All chart types',
    'team_plan_feature_4': 'Advanced analytics',
    'team_plan_feature_5': 'Team collaboration',
    'team_plan_feature_6': 'Priority support',
    'company_plan_title': 'Company Plan',
    'company_badge': 'COMPANY',
    'custom_pricing': 'Custom pricing',
    'company_plan_feature_1': 'Custom solutions',
    'company_plan_feature_2': 'Unlimited data',
    'company_plan_feature_3': 'Custom integrations',
    'company_plan_feature_4': 'Dedicated support',
    'contact_us_button': 'Contact Us',
    'payment_method_title': 'Payment Method',
    'no_payment_method_added': 'No payment method added yet.',
    'add_payment_method_button': 'Add Payment Method',
    'invoice_history_title': 'Invoice History',
    'invoice_column_title': 'Invoice',
    'date_column_title': 'Date',
    'status_column_title': 'Status',
    'amount_column_title': 'Amount',
    'plan_column_title': 'Plan',
    'actions_column_title': 'Actions',
    'status_paid': 'Paid',
    'status_unpaid': 'Unpaid',
    'free_plan': 'Free Plan',
    'pro_plan': 'Pro Plan',
    'avatar_update_success': 'Profile picture updated successfully!',
    'avatar_update_cancelled': 'Profile picture update cancelled.',
    'file_must_be_image_error': 'The file must be an image.',
    'image_size_limit_error': 'Image must be less than 5 MB.',
    'avatar_delete_success': 'Profile picture deleted successfully!',
    'save_button': 'Save',
    'cancel_button': 'Cancel',
    'start_free_trial_message': 'Start your free trial of {days} days',
    'plan_features_title': 'Features',
    'current_language_button': 'Current',
    'select_language_button': 'Select',

    // Projects
    'projects': 'Projects',
    'projects_description': 'Manage and organize your visualization projects',
    'create_new_project': 'Create New Project',
    'create_new_project_description': 'Add a new project to your dashboard',
    'project_name_required': 'Project name is required',
    'project_added_successfully': 'Project "{name}" has been created successfully',
    'project_updated_successfully': 'Project has been updated successfully',
    'project_deleted_successfully': 'Project has been deleted successfully',
    'edit_project': 'Edit Project',
    'edit_project_description': 'Make changes to your project',
    'search_projects': 'Search projects...',
    'sort_by': 'Sort by',
    'sort_by_name': 'Name',
    'sort_by_date': 'Date',
    'sort_by_favorite': 'Favorites',
    'last_modified': 'Last modified',
    'name': 'Name',
    'description': 'Description',
    'create_project': 'Create Project',
    'filter_by_status': 'Filter by status',
    'all_statuses': 'All statuses',
    'active': 'Active',
    'archived': 'Archived',
    'change_status': 'Change Status',
    'set_active': 'Set as Active',
    'set_archived': 'Set as Archived',
    'project_status_updated': 'Project status updated',
    'project_deleted': 'Project deleted',
    'project_updated': 'Project updated',
    'project_created': 'Project created',
    'project_favorited': 'Project added to favorites',
    'project_unfavorited': 'Project removed from favorites',
    'archive': 'Archive',
    'activate': 'Activate',
    'project_archived': 'Project archived',
    'project_activated': 'Project activated',
    'no_projects_yet': 'No projects yet',
    'start_by_creating_one': 'Start by creating one!',
    'confirm_delete_project': 'Confirm Delete Project',
    'confirm_delete_project_description': 'To confirm deletion, type the project name below:',
    'account': 'Account',
    'billing': 'Billing',
    'plans': 'Plans',
    'members': 'Members',
    'notifications': 'Notifications',
    'api': 'API',
    'welcome': 'Welcome, {name}!',

    // Notification Section
    'notification_settings_title': 'Notification Settings',
    'notification_settings_description': 'Manage how you receive notifications for important updates.',
    'email_notifications': 'Email notifications',
    'push_notifications': 'Push notifications',
    'notification_preferences_saved': 'Notification preferences saved',
    'notification_preferences_saved_desc': 'Your notification preferences have been updated.',
    'email_notifications_enabled': 'Email notifications enabled',
    'email_notifications_disabled': 'Email notifications disabled',
    'push_notifications_enabled': 'Push notifications enabled',
    'push_notifications_disabled': 'Push notifications disabled',
    'saving': 'Saving...',
    'email_notifications_desc': 'Receive important updates via email.',
    'push_notifications_desc': 'Get instant push notifications on your device.',
    'security_notifications': 'Security alerts',
    'security_notifications_desc': 'Be notified about security-related activity.',
    'security_notifications_enabled': 'Security alerts enabled',
    'security_notifications_disabled': 'Security alerts disabled',
    'reset_to_default': 'Reset to default',
    'last_saved_at': 'Last saved at',
    'notification_preferences_reset': 'Notification preferences reset to default',

    // Database Connections
    'database_connections': 'Database Connections',
    'type': 'Type',
    'host': 'Host',
    'port': 'Port',
    'user': 'User',
    'password': 'Password',
    'db_name': 'Database Name',
    'add_database': 'Add Database',
    'remove': 'Remove',
    'at_least_one_database_required': 'At least one database connection is required.',
    'delete_project': 'Delete Project',

    // Auth
    'continue_with_google': 'Continue with Google',
    'continue_with_github': 'Continue with GitHub',
    'login': 'Login',
    'register': 'Register',
    'create_account': 'Create an account',
    'or': 'or',
    'welcome_back': 'Welcome back',
    'login_with_oauth': 'Login with your Google or GitHub account',
    'or_continue_with': 'Or continue with',
    'sign_up': 'Sign up',
    'already_have_account': 'Already have an account?',

    // Multi-database Widget
    'multi_db_widget_config_title': 'Configure the "Multi-database Table" widget',
    'multi_db_widget_help_title': 'What is this widget for?',
    'multi_db_widget_help_1': 'This widget allows you to display and cross-reference data from several different databases in a single integrated table.',
    'multi_db_widget_help_2': 'Select at least two connections: only tables present in all selected connections will be available for comparison and analysis.',
    'multi_db_widget_no_compatible_tables': 'No compatible tables for the selected connections.',
    'multi_db_widget_select_tables': 'Select tables',
    'multi_db_widget_tables_help': 'Only tables present in all selected connections are shown below.',
    'multi_db_widget_title': 'Multi-database Table',
    'multi_db_widget_description': 'This widget allows you to display and cross-reference data from several different databases in a single integrated table. Select compatible connections and tables to view and compare your data in a unified way.',
    'multi_db_widget_configure_help': 'Configure connections and tables from the settings menu to use this multi-database widget.',
    'multi_db_widget_loading': 'Loading integrated data...',
    'multi_db_widget_error': 'Error loading integrated data',
    'multi_db_widget_no_data': 'No data to display.',
    'multi_db_widget_search_placeholder': 'Search in {{table}}',

    // Connections, Schemas, Widgets, Public, Private, No Description
    'connections': 'Connections',
    'schemas': 'Schemas',
    'widgets': 'Widgets',
    'public': 'Public',
    'private': 'Private',
    'no_description': 'No description',
    'open_dashboard': 'Open Dashboard',
  },
  fr: {
    // Common
    'settings': 'Paramètres',
    'select_language': 'Sélectionner la langue...',
    'search_language': 'Rechercher une langue...',
    'no_language_found': 'Aucune langue trouvée.',
    'light_mode': 'Mode Clair',
    'dark_mode': 'Mode Sombre',
    'system_theme': 'Thème Système',
    'dashboard': 'Tableau de bord',
    'profile': 'Profil',
    'help_documentation': 'Aide & Documentation',
    'language': 'Langue',
    
    // Visualizations
    'visualizations': 'Visualisations',
    'add_visualization': 'Ajouter une nouvelle visualisation',
    'edit_visualization': 'Modifier la visualisation',
    'delete_visualization': 'Supprimer la visualisation',
    'copy_link': 'Copier le lien',
    'visualization_added': 'Visualisation ajoutée avec succès',
    'visualization_created': 'La visualisation "{name}" a été créée.',
    'visualization_deleted': 'La visualisation "{name}" a été supprimée.',
    'visualization_updated': 'La visualisation "{name}" a été renommée en "{newName}".',
    'link_copied': 'Lien copié',
    'link_copied_title': 'Lien Copié',
    'link_copied_description': 'Le lien pour "{name}" a été copié dans le presse-papiers.',
    'create_visualization': 'Créer une visualisation',
    'visualization_name': 'Nom',
    'visualization_type': 'Icône',
    'delete_visualization_confirm': 'Êtes-vous sûr de vouloir supprimer {name} ? Cette action est irréversible.',
    'visualization_added_title': 'Visualisation Ajoutée',
    'visualization_deleted_title': 'Visualisation Supprimée',
    'visualization_updated_title': 'Visualisation Mise à Jour',
    'visualization_deleted_confirm': 'Êtes-vous sûr de vouloir supprimer {name} ? Cette action est irréversible.',
    'add_visualization_button_tooltip': 'Ajouter une visualisation',
    
    // Chart Types
    'chart_types': 'Types de graphiques',
    'bar_charts': 'Graphiques à barres',
    'line_charts': 'Graphiques linéaires',
    'pie_charts': 'Graphiques circulaires',
    'tables': 'Tableaux',
    'data_tables': 'Tableaux de données',
    'multiples_datatables': 'Multiples Databases',
    'basic_bar': 'Barre basique',
    'stacked_bar': 'Barre empilée',
    'grouped_bar': 'Barre groupée',
    'horizontal_bar': 'Barre horizontale',
    'basic_line': 'Ligne basique',
    'area_line': 'Zone linéaire',
    'stacked_area': 'Zone empilée',
    'basic_pie': 'Camembert basique',
    'donut': 'Donut',
    'nested_pie': 'Camembert imbriqué',

    // Actions
    'save': 'Enregistrer',
    'cancel': 'Annuler',
    'delete': 'Supprimer',
    'edit': 'Modifier',
    'confirm': 'Confirmer',
    'are_you_sure': 'Êtes-vous sûr ?',
    'add': 'Ajouter',
    'save_changes_button': 'Enregistrer les modifications',
    'logout_button': 'Déconnexion',
    'logout_all_button': 'Déconnecter tout',
    'delete_account_button': 'Supprimer le compte',
    'next_button': 'Suivant',
    'verify_change_button': 'Vérifier & Changer',

    // Status
    'loading': 'Chargement...',
    'error': 'Erreur',
    'success': 'Succès',

    // Visualization dialogs
    'add_visualization_description': 'Créer une nouvelle visualisation',
    'edit_visualization_description': 'Modifier les détails de votre visualisation.',

    // Edit Mode
    'edit_order_tooltip': 'Modifier l\'ordre',
    'done_editing_tooltip': 'Terminer l\'édition',

    // Social Connections
    'social_connections': 'Connexions Sociales',
    'social_connections_description': 'Gérez vos connexions de compte social.',
    'connect_github_description': 'Connectez votre compte GitHub pour importer des dépôts et gérer des projets.',
    'connect_google_description': 'Connectez votre compte Google pour accéder à Google Drive et d\'autres services.',
    'connect': 'Connecter',

    // Account Section
    'password_change_success': 'Mot de passe changé avec succès !',
    'password_too_short': 'Le nouveau mot de passe doit contenir au moins 6 caractères.',
    'incorrect_current_password': 'Mot de passe actuel incorrect.',
    'account_settings_title': 'Compte',
    'account_settings_description': 'Gérez les paramètres et les préférences de votre compte.',
    'profile_picture_title': 'Image de profil',
    'user_avatar_alt': 'Avatar de l\'utilisateur',
    'upload_new_picture_button': 'Télécharger une nouvelle image',
    'delete_picture_button': 'Supprimer',
    'image_upload_requirements': 'PNG, JPEG de moins de 15 Mo',
    'full_name_title': 'Nom complet',
    'first_name_label': 'Prénom',
    'last_name_label': 'Nom',
    'full_name_update_success': 'Nom complet mis à jour avec succès !',
    'contact_email_title': 'E-mail de contact',
    'contact_email_description': 'Gérez l\'adresse e-mail de votre compte pour les factures.',
    'email_label': 'E-mail',
    'change_email_button': 'Changer l\'e-mail',
    'password_title': 'Mot de passe',
    'password_description': 'Modifiez votre mot de passe actuel.',
    'current_password_label': 'Mot de passe actuel',
    'toggle_password_visibility': 'Basculer la visibilité du mot de passe',
    'new_password_label': 'Nouveau mot de passe',
    'update_password_button': 'Mettre à jour le mot de passe',
    'two_factor_auth_title': 'Authentification à deux facteurs (2FA)',
    'two_factor_auth_description': 'Ajoutez une couche de sécurité supplémentaire à votre compte.',
    '2fa_status_label': 'Statut',
    '2fa_currently_disabled': '2FA est actuellement désactivée.',
    '2fa_coming_soon': '2FA bientôt disponible !',
    '2fa_enable_instructions': 'Pour activer la 2FA, vous aurez besoin d\'une application d\'authentification (par exemple, Google Authenticator, Authy).',
    'connected_devices_title': 'Appareils connectés',
    'connected_devices_description': 'Gérez vos sessions et appareils actifs.',
    'current_session_label': 'Session actuelle',
    'current_session_details': 'Connecté depuis Chrome sur Windows.',
    'logout_current_session_success': 'Déconnecté de la session actuelle.',
    'other_sessions_label': 'Autres sessions',
    'no_other_sessions': 'Aucune autre session active.',
    'logout_all_sessions_success': 'Déconnecté de toutes les autres sessions.',
    'delete_account_title': 'Supprimer le compte',
    'delete_account_description': 'Supprimez définitivement votre compte et toutes vos données.',
    'delete_account_warning': 'La suppression de votre compte est irréversible. Toutes vos données seront définitivement supprimées.',
    'account_deletion_coming_soon': 'Suppression de compte bientôt disponible !',
    'change_email_dialog_title': 'Changer l\'e-mail',
    'verify_email_dialog_title': 'Vérifier l\'e-mail',
    'change_email_dialog_description': 'Entrez votre nouvelle adresse e-mail.',
    'verify_email_dialog_description': 'Entrez le code OTP envoyé à votre nouvelle adresse e-mail.',
    'new_email_label': 'Nouvel e-mail',
    'confirm_new_email_label': 'Confirmer le nouvel e-mail',
    'otp_sent_success': 'OTP envoyé à votre nouvel e-mail.',
    'emails_do_not_match_or_invalid': 'Les e-mails ne correspondent pas ou sont invalides.',
    'email_change_success': 'E-mail changé avec succès !',
    'invalid_otp': 'OTP invalide.',

    // Billing Section
    'loading_billing_information': 'Chargement des informations de facturation...',
    'billing_title': 'Facturation',
    'billing_description': 'Gérez votre abonnement et vos détails de facturation.',
    'free_plan_title': 'Plan Gratuit',
    'free_plan_description': 'Gratuit pour une utilisation individuelle avec les fonctionnalités de visualisation de base. Importez jusqu\'à 1 Go de données, 5 visualisations et 1 connexion à la base de données.',
    'per_month': '/ mois',
    'upgrade_button': 'Mettre à niveau',
    'choose_your_plan_title': 'Choisissez votre plan',
    'choose_your_plan_description': 'Trouvez le plan parfait pour propulser votre parcours de visualisation de données.',
    'monthly_billing': 'Mensuel',
    'yearly_billing': 'Annuel',
    'two_months_free': '2 mois gratuits',
    'free_badge': 'GRATUIT',
    'per_year': '/ an',
    'free_plan_feature_1': '1 projet, 1 base de données',
    'free_plan_feature_2': '1 GB of data',
    'free_plan_feature_3': 'Basic charts',
    'current_plan_button': 'Plan Actuel',
    'most_popular_badge': 'Le plus populaire',
    'pro_plan_title': 'Plan Pro',
    'pro_badge': 'PRO',
    'pro_plan_feature_1': '10 projects, 3 database connections',
    'pro_plan_feature_2': '5 GB of data',
    'pro_plan_feature_3': 'Advanced charts (donut, radar, heatmaps)',
    'pro_plan_feature_4': 'Cloud backup',
    'pro_plan_feature_5': '1 guest collaboration',
    'pro_plan_feature_6': 'Priority support',
    'upgrade_plan_button': 'Mettre à niveau le plan',
    'team_plan_title': 'Plan Équipe',
    'team_badge': 'ÉQUIPE',
    'team_plan_feature_1': 'Projets illimités, 10 database connections',
    'team_plan_feature_2': '20 GB of data',
    'team_plan_feature_3': 'Tous les types de graphiques',
    'team_plan_feature_4': 'Advanced analytics',
    'team_plan_feature_5': 'Team collaboration',
    'team_plan_feature_6': 'Priority support',
    'company_plan_title': 'Plan Entreprise',
    'company_badge': 'ENTREPRISE',
    'custom_pricing': 'Sur devis',
    'company_plan_feature_1': 'Solutions personnalisées',
    'company_plan_feature_2': 'Données illimitées',
    'company_plan_feature_3': 'Intégrations personnalisées',
    'company_plan_feature_4': 'Support dédié',
    'contact_us_button': 'Nous Contacter',
    'payment_method_title': 'Méthode de Paiement',
    'no_payment_method_added': 'Aucune méthode de paiement ajoutée pour le moment.',
    'add_payment_method_button': 'Ajouter une Méthode de Paiement',
    'invoice_history_title': 'Historique des Factures',
    'invoice_column_title': 'Facture',
    'date_column_title': 'Date',
    'status_column_title': 'Statut',
    'amount_column_title': 'Montant',
    'plan_column_title': 'Plan',
    'actions_column_title': 'Actions',
    'status_paid': 'Payé',
    'status_unpaid': 'Impayé',
    'free_plan': 'Plan Gratuit',
    'pro_plan': 'Plan Pro',
    'avatar_update_success': 'Photo de profil mise à jour avec succès !',
    'avatar_update_cancelled': 'Mise à jour de la photo de profil annulée.',
    'file_must_be_image_error': 'Le fichier doit être une image.',
    'image_size_limit_error': 'L\'image doit faire moins de 5 Mo.',
    'avatar_delete_success': 'Photo de profil supprimée avec succès !',
    'save_button': 'Enregistrer',
    'cancel_button': 'Annuler',
    'start_free_trial_message': 'Commencez votre essai gratuit de {days} jours',
    'plan_features_title': 'Fonctionnalités',
    'current_language_button': 'Actuel',
    'select_language_button': 'Sélectionner',

    // Projects
    'projects': 'Projets',
    'projects_description': 'Gérez et organisez vos projets de visualisation',
    'create_new_project': 'Créer un nouveau projet',
    'create_new_project_description': 'Ajouter un nouveau projet à votre tableau de bord',
    'project_name_required': 'Le nom du projet est requis',
    'project_added_successfully': 'Le projet "{name}" a été créé avec succès',
    'project_updated_successfully': 'Le projet a été mis à jour avec succès',
    'project_deleted_successfully': 'Le projet a été supprimé avec succès',
    'edit_project': 'Modifier le projet',
    'edit_project_description': 'Apporter des modifications à votre projet',
    'search_projects': 'Rechercher des projets...',
    'sort_by': 'Trier par',
    'sort_by_name': 'Nom',
    'sort_by_date': 'Date',
    'sort_by_favorite': 'Favoris',
    'last_modified': 'Dernière modification',
    'name': 'Nom',
    'description': 'Description',
    'create_project': 'Créer le projet',
    'filter_by_status': 'Filtrer par statut',
    'all_statuses': 'Tous les statuts',
    'active': 'Actif',
    'archived': 'Archivé',
    'change_status': 'Changer le Statut',
    'set_active': 'Définir comme Actif',
    'set_archived': 'Définir comme Archivé',
    'project_status_updated': 'Statut du projet mis à jour',
    'project_deleted': 'Projet supprimé',
    'project_updated': 'Projet mis à jour',
    'project_created': 'Projet créé',
    'project_favorited': 'Projet ajouté aux favoris',
    'project_unfavorited': 'Projet retiré des favoris',
    'archive': 'Archiver',
    'activate': 'Activer',
    'project_archived': 'Projet archivé',
    'project_activated': 'Projet activé',
    'no_projects_yet': 'Aucun projet pour l\'instant',
    'start_by_creating_one': 'Commencez par en créer un !',
    'confirm_delete_project': 'Confirmer la suppression du projet',
    'confirm_delete_project_description': 'Pour confirmer la suppression, saisissez le nom du projet ci-dessous :',
    'account': 'Compte',
    'billing': 'Facturation',
    'plans': 'Plans',
    'members': 'Membres',
    'notifications': 'Notifications',
    'api': 'API',
    'welcome': 'Bienvenue, {name}!',

    // Notification Section
    'notification_settings_title': 'Paramètres de notification',
    'notification_settings_description': 'Gérez la façon dont vous recevez les notifications pour les mises à jour importantes.',
    'email_notifications': 'Notifications par e-mail',
    'push_notifications': 'Notifications push',
    'notification_preferences_saved': 'Préférences de notification enregistrées',
    'notification_preferences_saved_desc': 'Vos préférences de notification ont été mises à jour.',
    'email_notifications_enabled': 'Notifications e-mail activées',
    'email_notifications_disabled': 'Notifications e-mail désactivées',
    'push_notifications_enabled': 'Notifications push activées',
    'push_notifications_disabled': 'Notifications push désactivées',
    'saving': 'Enregistrement...',
    'email_notifications_desc': 'Recevez des mises à jour importantes par e-mail.',
    'push_notifications_desc': 'Recevez des notifications push instantanées sur votre appareil.',
    'security_notifications': 'Alertes de sécurité',
    'security_notifications_desc': 'Soyez averti des activités liées à la sécurité.',
    'security_notifications_enabled': 'Alertes de sécurité activées',
    'security_notifications_disabled': 'Alertes de sécurité désactivées',
    'reset_to_default': 'Réinitialiser par défaut',
    'last_saved_at': 'Dernière sauvegarde à',
    'notification_preferences_reset': 'Préférences de notification réinitialisées par défaut',

    // Database Connections
    'database_connections': 'Connexions à la base de données',
    'type': 'Type',
    'host': 'Hôte',
    'port': 'Port',
    'user': 'Utilisateur',
    'password': 'Mot de passe',
    'db_name': 'Nom de la base',
    'add_database': 'Ajouter une base',
    'remove': 'Supprimer',
    'at_least_one_database_required': 'Au moins une connexion à une base de données est requise.',
    'delete_project': 'Supprimer le projet',

    // Auth
    'continue_with_google': 'Continuer avec Google',
    'continue_with_github': 'Continuer avec GitHub',
    'login': 'Connexion',
    'register': 'Inscription',
    'create_account': 'Créer un compte',
    'or': 'ou',
    'welcome_back': 'Bon retour',
    'login_with_oauth': 'Connectez-vous avec Google ou GitHub',
    'or_continue_with': 'Ou continuez avec',
    'sign_up': 'S\'inscrire',
    'already_have_account': 'Vous avez déjà un compte ?',

    // Multi-database Widget
    'multi_db_widget_config_title': 'Configurer le widget « Tableau multi-bases de données »',
    'multi_db_widget_help_title': 'À quoi sert ce widget ?',
    'multi_db_widget_help_1': 'Ce widget vous permet d\'afficher et de croiser des données provenant de plusieurs bases de données différentes, dans un seul tableau intégré.',
    'multi_db_widget_help_2': 'Sélectionnez au moins deux connexions : seules les tables présentes dans toutes les connexions seront disponibles pour comparaison et analyse.',
    'multi_db_widget_no_compatible_tables': 'Aucune table compatible pour les connexions sélectionnées.',
    'multi_db_widget_select_tables': 'Sélectionnez les tables',
    'multi_db_widget_tables_help': 'Seules les tables présentes dans toutes les connexions sélectionnées sont affichées ci-dessous.',
    'multi_db_widget_title': 'Tableau multi-bases de données',
    'multi_db_widget_description': 'Ce widget permet d\'afficher et de croiser des données provenant de plusieurs bases de données différentes, dans un seul tableau intégré. Sélectionnez les connexions et les tables compatibles pour visualiser et comparer vos données de façon unifiée.',
    'multi_db_widget_configure_help': 'Configurez les connexions et tables depuis le menu de configuration pour utiliser ce widget multi-bases.',
    'multi_db_widget_loading': 'Chargement des données intégrées...',
    'multi_db_widget_error': 'Erreur lors du chargement des données intégrées',
    'multi_db_widget_no_data': 'Aucune donnée à afficher.',
    'multi_db_widget_search_placeholder': 'Rechercher dans {{table}}',

    // Connections, Schemas, Widgets, Public, Private, No Description
    'connections': 'Connexions',
    'schemas': 'Schémas',
    'widgets': 'Widgets',
    'public': 'Public',
    'private': 'Privé',
    'no_description': 'Aucune description',
    'open_dashboard': 'Ouvrir Dashboard',
  },
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')
  const [mounted, setMounted] = useState(false)

  // Handle client-side language detection after mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('language')
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'fr')) {
      setLanguageState(savedLanguage as Language)
    } else {
      const browserLanguage = navigator.language.split('-')[0]
      if (browserLanguage === 'fr') {
        setLanguageState('fr')
      }
    }
    setMounted(true)
  }, [])

  const handleSetLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('language', lang)
  }

  const t = (key: string, params?: Record<string, string>) => {
    const translation = translations[language][key]
    if (!translation) {
      console.warn(`Translation key "${key}" not found for language "${language}"`)
      return key
    }
    if (params) {
      return Object.entries(params).reduce((acc, [key, value]) => {
        return acc.replace(new RegExp(`\\{${key}\\}`, 'g'), value)
      }, translation)
    }
    return translation
  }

  // Prevent flash of wrong language by not rendering until mounted
  if (!mounted) {
    return null
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}