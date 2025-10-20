"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

type Language = "en" | "fr"

type TranslationKey = keyof (typeof translations)["en"]

interface LanguageContextType {
	language: Language
	setLanguage: (lang: Language) => void
	t: (key: TranslationKey, params?: Record<string, string>) => string
}

// Only include translation keys that are actually used in the codebase
// --- Ensure all translation keys (including those with variables) are inside the en/fr objects, not outside ---
const translations = {
	en: {
		keep_current_password: "Keep current password",
		// Dashboard Layout
		dashboard_loading_project_data: "Loading project data...",
		dashboard_loading_widgets: "Loading widgets...",
		dashboard_error_loading_widgets: "Error loading widgets",
		dashboard_no_widgets_title: "Your {project} Project has no widgets yet.",
		dashboard_no_widgets_subtitle: "Start building your Vizboard.",
		new_vizboard_coming_soon: "A new Vizboard is coming soon!",
		// Auth/CardWrapper legal and navigation
		by_clicking_continue_agree: "By clicking continue, you agree to our",
		terms_of_service: "Terms of Service",
		and: "and",
		privacy_policy: "Privacy Policy",
		// WidgetSettingsMenu
		open_widget_settings: "Open widget settings",
		edit_widget: "Edit Widget",
		delete_widget: "Delete Widget",
		delete_widget_warning:
			'This action cannot be undone. This will permanently delete the widget "{name}" and all its associated data.',
		widget_details: "Widget Details",
		type: "Type",
		description: "Description",
		no_description: "No description",
		created: "Created",
		cancel: "Cancel",
		deleting: "Deleting...",
		delete: "Delete",
		refresh_data: "Refresh Data",
		refreshing: "Refreshing...",
		refresh_success: "Data refreshed successfully",
		refresh_error: "Failed to refresh data",

		// Toast messages for refresh functionality
		data_refreshed_successfully: "Data refreshed successfully",
		widget_data_updated:
			"Widget data has been updated with the latest information.",
		failed_to_refresh_data: "Failed to refresh data",
		refresh_error_try_again:
			"There was an error refreshing the data. Please try again.",

		columns: "Columns",
		search_in: "Search in {table}",
		// DataTable
		no_results: "No results.",
		rows_count: "{filtered} of {total} row(s)",
		page_of: "Page {page} of {total}",
		rows: "Rows",
		rows_per_page: "Rows per page",
		// DatatableWidget
		select_table: "Select Table",
		no_tables_available: "No tables available",
		no_tables_configured: "No tables configured for this widget.",
		loading_table_data: "Loading table data...",
		unable_to_load_data: "We were unable to load the data.",
		try_again_later: "Please try again in a few minutes.",
		data_not_found_for_table: "Data not found for this table.",

		// WidgetError component messages
		configuration_incomplete: "Configuration incomplete",
		configure_tables_to_display_data: "Configure tables to display data.",
		select_table_to_view_data: "Select a table to view data",
		choose_table_from_dropdown: "Choose a table from the dropdown menu.",
		connection_lost: "You are offline",
		check_internet_connection: "Please check your internet connection.",
		data_fetch_failed_check_connection:
			"Data fetch failed. Please check your connection.",
		please_wait_while_loading: "Please wait while data is being loaded.",
		no_data_available: "No data available",
		table_contains_no_records: "This table contains no records.",
		configuration_incomplete: "Configuration incomplete",
		configure_connections_and_tables:
			"Configure connections and tables to display data.",

		// Widget error messages for SectionTitle and TextBlock
		unable_to_load_widget: "Unable to load widget",
		widget_data_unavailable: "Widget data is unavailable or corrupted.",
		widget_title_missing: "Widget title missing",
		configure_widget_title: "Please configure a title for this widget.",
		widget_content_missing: "Widget content missing",
		configure_widget_content: "Please configure content for this widget.",
		configure_widget_title_or_description:
			"Please configure a title or description for this widget.",

		// DatatableWidget
		select_table: "Select Table",
		no_tables_available: "No tables available",
		no_tables_configured: "No tables configured for this widget.",
		loading_table_data: "Loading table data...",
		unable_to_load_data: "We were unable to load the data.",
		try_again_later: "Please try again in a few minutes.",
		data_not_found_for_table: "Data not found for this table.",
		// DataTable
		no_results: "No results.",
		rows_count: "{filtered} of {total} row(s)",
		page_of: "Page {page} of {total}",
		rows: "Rows",
		rows_per_page: "Rows per page",
		// AppSidebar navigation
		layout: "Layout",
		edit_mode: "Edit Mode",
		open_widget_menu: "Open menu to add a new widget of type {type}",
		widget_subtypes_menu: "{type} widget subtypes menu",
		select_widget_subtype: "Select {subtype} widget",
		reorder_widget: "Reorder widget {name}",
		// ChartConfig widget keys
		chart_widget_title: "Widget Title",
		chart_widget_description: "Widget Description",
		chart_widget_enter_title: "Enter a title for this {chartType} Chart Widget",
		chart_widget_add_optional_description:
			"Add an optional description to help identify this {chartType} Chart Widget",
		chart_widget_select_connection: "Select Connection",
		chart_widget_select_connection_desc:
			"Select the database connection that contains your data",
		chart_widget_choose_connection_placeholder:
			"Choose a database connection...",
		chart_widget_no_connections:
			"No database connections available. Please configure a database connection first.",
		chart_widget_select_table: "Select Table",
		chart_widget_select_table_desc:
			"Choose the table that contains the data for your chart",
		chart_widget_choose_table_placeholder: "Select a table...",
		chart_widget_no_tables_found: "No tables found",
		chart_widget_no_tables_accessible:
			"The selected database connection doesn't contain any accessible tables",
		chart_widget_categories_labels: "Categories/Labels",
		chart_widget_x_axis_column: "X-Axis Column",
		chart_widget_select_x_axis_column: "Select column for X-axis...",
		// UNUSED/ORPHANED KEYS
		// chart_widget_no_text_columns: "No text or date columns found in this table. You need at least one non-numeric column for the X-axis.",
		// chart_widget_group_values: "Group values",
		// chart_widget_aggregation_mode: "Aggregation Mode",
		// chart_widget_sum: "Sum",
		// chart_widget_average: "Average",
		// chart_widget_numeric_columns_selected: "{selected} of {total} numeric columns selected",
		chart_widget_values: "Values",
		chart_widget_y_axis_columns: "Y-Axis Columns",
		chart_widget_select_y_axis_columns:
			"Select one or more numeric columns for chart values",
		chart_widget_no_numeric_columns:
			"No numeric columns found in this table. You need at least one numeric column for the Y-axis values.",
		chart_widget_numeric_columns_selected:
			"{selected} of {total} numeric columns selected",
		chart_widget_group_values: "Group values",
		chart_widget_aggregation_mode: "Aggregation Mode",
		chart_widget_sum: "Sum",
		chart_widget_average: "Average",
		chart_widget_cancel: "Cancel",
		chart_widget_update_chart: "Update {chartType} Chart",
		chart_widget_create_chart: "Create {chartType} Chart",
		chart_widget_required: "Required",
		chart_widget_numeric: "Numeric",
		chart_widget_text: "Text",
		chart_widget_no_project_selected: "No project selected",
		chart_widget_loading_config: "Loading configuration...",
		chart_widget_error_loading_dashboard:
			"Error loading dashboard data: {error}",
		// ColumnFilterDialog keys
		filter_by_label: "Filter by",
		filter_reset: "Reset",
		filter_apply: "Apply",
		filter_column: "Filter column {column}",
		// Tables pagination
		first_page: "First Page",
		previous_page: "Previous Page",
		next_page: "Next Page",
		last_page: "Last Page",
		// StringFilterUI keys
		string_filter_search: "Search string...",
		// SelectFilterUI keys
		select_filter_all: "All",
		// NumberFilterUI keys
		number_filter_operator: "Operator",
		number_filter_eq: "Equal to",
		number_filter_gt: "Greater than",
		number_filter_lt: "Less than",
		number_filter_between: "Between...",
		number_filter_contains: "Contains...",
		number_filter_min: "Min",
		number_filter_max: "Max",
		number_filter_search_substring: "Search substring...",
		number_filter_number: "Number...",
		// DateFilterUI keys
		date_filter_label: "Date range",
		// BooleanFilterUI keys
		boolean_filter_all: "All",
		boolean_filter_true: "True",
		boolean_filter_false: "False",
		// ArrayFilterUI keys
		array_filter_mode: "Mode",
		array_filter_contains_any: "Contains any",
		array_filter_contains_all: "Contains all",
		array_filter_value_placeholder: "Value (comma separated)",
		// IntegratedDatatableConfigDialog keys
		integrated_datatable_enter_title:
			"Enter a title for this integrated datatable widget",
		integrated_datatable_add_optional_description:
			"Add an optional description to help identify this integrated datatable widget",
		integrated_datatable_select_connections: "Select Connections",
		integrated_datatable_choose_connections_desc:
			"Choose at least two database connections to integrate",
		integrated_datatable_connections_selected:
			"{selected} of {total} connections selected",
		integrated_datatable_select_two_connections:
			"Select at least two connections to continue",
		integrated_datatable_choose_tables_desc:
			"Choose tables that exist in all selected databases with compatible schemas",
		integrated_datatable_finding_compatible_tables:
			"Finding compatible tables...",
		integrated_datatable_tables_selected:
			"{selected} of {total} compatible tables selected",
		integrated_datatable_update: "Update Integrated Datatable",
		integrated_datatable_create: "Create Integrated Datatable",
		// DatatableConfig widget keys
		datatable_widget_title: "Widget Title",
		datatable_required: "Required",
		datatable_enter_title: "Enter a title for this datatable widget",
		datatable_widget_description: "Widget Description",
		datatable_add_optional_description:
			"Add an optional description to help identify this datatable widget",
		datatable_select_connection: "Select Connection",
		datatable_select_connection_desc:
			"Select the database connection that contains your data",
		datatable_choose_connection_placeholder: "Choose a database connection...",
		datatable_no_connections:
			"No database connections available. Please configure a database connection first.",
		datatable_select_tables: "Select Tables",
		datatable_select_all: "Select all",
		datatable_choose_tables_desc:
			"Choose which tables to include in your datatable widget",
		datatable_tables_selected: "tables selected",
		datatable_no_tables_found: "No tables found",
		datatable_no_tables_accessible:
			"The selected database connection doesn't contain any accessible tables",
		datatable_cancel: "Cancel",
		datatable_update: "Update Simple Datatable",
		datatable_create: "Create Simple Datatable",
		widget_title: "Widget Title",
		widget_description: "Widget Description",
		enter_title_for_widget: "Enter a title for this widget",
		add_description_to_help_identify_widget:
			"Add a description to help identify this {subtype} widget",
		add_optional_description_to_help_identify_widget:
			"Add an optional description to help identify this {subtype} widget",
		multiples_datatables: "Multiple Datatables",
		grouped_bar: "Grouped Bar",
		area_line: "Area Line",
		stacked_area: "Stacked Area",
		donut: "Donut",
		nested_pie: "Nested Pie",
		tables: "Tables",
		data_tables: "Data Tables",
		required: "Required",
		create: "Create",
		edit: "Edit",
		// Common
		settings: "Settings",
		select_language: "Select language...",
		search_language: "Search language...",
		no_language_found: "No language found.",
		light_mode: "Light Mode",
		dark_mode: "Dark Mode",
		system_theme: "System Theme",
		dashboard: "Dashboard",
		profile: "Profile",
		help_documentation: "Help & Documentation",
		language: "Language",

		// Visualizations
		visualizations: "Visualizations",
		add_visualization: "Add New Visualization",
		edit_visualization: "Edit Visualization",
		delete_visualization: "Delete Visualization",
		copy_link: "Copy Link",
		visualization_added: "Visualization added successfully",
		visualization_created: 'The visualization "{name}" has been created.',
		visualization_deleted: 'The visualization "{name}" has been deleted.',
		visualization_updated:
			'The visualization "{name}" has been renamed to "{newName}".',
		link_copied: "Link copied",
		link_copied_title: "Link Copied",
		link_copied_description:
			'The link for "{name}" has been copied to clipboard.',
		create_visualization: "Create Visualization",
		visualization_name: "Name",
		visualization_type: "Icon",
		delete_visualization_confirm:
			"Are you sure you want to delete {name}? This action cannot be undone.",
		visualization_added_title: "Visualization Added",
		visualization_deleted_title: "Visualization Deleted",
		visualization_updated_title: "Visualization Updated",
		visualization_deleted_confirm:
			"Are you sure you want to delete {name}? This action cannot be undone.",
		add_visualization_button_tooltip: "Add Visualization",

		// Chart Types
		chart_types: "Widgets",
		// datatables
		datatables: "Datatables",
		simple_dataTable: "Simple Datatable",
		integrated_dataTable: "Integrated Datatable",
		// area_charts
		area_charts: "Area Charts",
		basic_area: "Basic Area",
		linear_area: "Linear Area",
		step_area: "Step Area",
		// bar_charts
		bar_charts: "Bar Charts",
		basic_bar: "Basic Bar",
		stacked_bar: "Stacked Bar",
		horizontal_bar: "Horizontal Bar",
		// line_charts
		line_charts: "Line Charts",
		basic_line: "Basic Line",
		linear_line: "Linear Line",
		step_line: "Step Line",
		// pie_charts
		pie_charts: "Pie Charts",
		basic_pie: "Basic Pie",
		donut_pie: "Donut Pie",
		stacked_pie: "Stacked Pie",
		// text_titles
		text_titles: "Texts & Titles",
		section_title: "Section Title",
		text_block: "Text Block",

		// Actions
		save: "Save",
		cancel: "Cancel",
		delete: "Delete",
		edit: "Edit",
		confirm: "Confirm",
		are_you_sure: "Are you sure?",
		add: "Add",
		save_changes_button: "Save changes",
		logout_button: "Logout",
		logout_all_button: "Logout All",
		delete_account_button: "Delete Account",
		next_button: "Next",
		verify_change_button: "Verify & Change",

		// Status
		loading: "Loading...",
		error: "Error",
		success: "Success",

		// Visualization dialogs
		add_visualization_description: "Create a new visualization",
		edit_visualization_description: "Edit the details of your visualization.",

		// Edit Mode
		edit_order_tooltip: "Edit Order",
		done_editing_tooltip: "Done Editing",
		collapse_text_block: "Collapse Text Block",
		expand_text_block: "Expand Text Block",
		collapse_chart: "Collapse Chart",
		expand_chart: "Expand Chart",

		// Social Connections
		social_connections: "Social Connections",
		social_connections_description: "Manage your social account connections.",
		connect_github_description:
			"Connect your GitHub account to import repositories and manage projects.",
		connect_google_description:
			"Connect your Google account to access Google Drive and other services.",
		connect: "Connect",

		// Account Section
		password_change_success: "Password changed successfully!",
		password_too_short: "New password must be at least 6 characters long.",
		incorrect_current_password: "Incorrect current password.",
		account_settings_title: "Account",
		account_settings_description:
			"Manage your account settings and preferences.",
		profile_picture_title: "Profile picture",
		user_avatar_alt: "User Avatar",
		upload_new_picture_button: "Upload new picture",
		delete_picture_button: "Delete",
		image_upload_requirements: "PNG, JPEG under 15MB",
		full_name_title: "Full name",
		first_name_label: "First name",
		last_name_label: "Last name",
		full_name_update_success: "Full name updated successfully!",
		contact_email_title: "Contact email",
		contact_email_description:
			"Manage your accounts email address for the invoices.",
		email_label: "Email",
		change_email_button: "Change Email",
		password_title: "Password",
		password_description: "Modify your current password.",
		current_password_label: "Current password",
		toggle_password_visibility: "Toggle password visibility",
		new_password_label: "New password",
		update_password_button: "Update password",
		two_factor_auth_title: "Two-factor authentication (2FA)",
		two_factor_auth_description:
			"Add an additional layer of security to your account.",
		"2fa_status_label": "Status",
		"2fa_currently_disabled": "2FA is currently disabled.",
		"2fa_coming_soon": "2FA coming soon!",
		"2fa_enable_instructions":
			"To enable 2FA, you will need an authenticator app (e.g., Google Authenticator, Authy).",
		connected_devices_title: "Connected devices",
		connected_devices_description: "Manage your active sessions and devices.",
		current_session_label: "Current session",
		current_session_details: "Logged in from Chrome on Windows.",
		logout_current_session_success: "Logged out from current session.",
		other_sessions_label: "Other sessions",
		no_other_sessions: "No other active sessions.",
		logout_all_sessions_success: "Logged out from all other sessions.",
		delete_account_title: "Delete account",
		delete_account_description:
			"Permanently delete your account and all of your data.",
		delete_account_warning:
			"Deleting your account is irreversible. All your data will be permanently removed.",
		account_deletion_coming_soon: "Account deletion coming soon!",
		change_email_dialog_title: "Change Email",
		verify_email_dialog_title: "Verify Email",
		change_email_dialog_description: "Enter your new email address.",
		verify_email_dialog_description:
			"Enter the OTP sent to your new email address.",
		new_email_label: "New Email",
		confirm_new_email_label: "Confirm New Email",
		otp_sent_success: "OTP sent to your new email.",
		emails_do_not_match_or_invalid: "Emails do not match or are invalid.",
		email_change_success: "Email changed successfully!",
		invalid_otp: "Invalid OTP.",

		// Billing Section
		loading_billing_information: "Loading billing information...",
		billing_title: "Billing",
		billing_description: "Manage your subscription and billing details.",
		free_plan_title: "Free Plan",
		free_plan_description:
			"Free for individual use with core visualization features. Import up to 1GB of data, 5 visualizations, and 1 database connection.",
		per_month: "/ month",
		upgrade_button: "Upgrade",
		choose_your_plan_title: "Choose Your Plan",
		choose_your_plan_description:
			"Find the perfect plan to power your data visualization journey.",
		monthly_billing: "Monthly",
		yearly_billing: "Yearly",
		two_months_free: "2 months free",
		free_badge: "FREE",
		per_year: "/ year",
		free_plan_feature_1: "1 project, 1 database",
		free_plan_feature_2: "1 GB of data",
		free_plan_feature_3: "Basic charts",
		current_plan_button: "Current Plan",
		most_popular_badge: "Most Popular",
		pro_plan_title: "Pro Plan",
		pro_badge: "PRO",
		pro_plan_feature_1: "10 projects, 3 database connections",
		pro_plan_feature_2: "5 GB of data",
		pro_plan_feature_3: "Advanced charts (donut, radar, heatmaps)",
		pro_plan_feature_4: "Cloud backup",
		pro_plan_feature_5: "1 guest collaboration",
		pro_plan_feature_6: "Priority support",
		upgrade_plan_button: "Upgrade Plan",
		team_plan_title: "Team Plan",
		team_badge: "TEAM",
		team_plan_feature_1: "Unlimited projects, 10 database connections",
		team_plan_feature_2: "20 GB of data",
		team_plan_feature_3: "All chart types",
		team_plan_feature_4: "Advanced analytics",
		team_plan_feature_5: "Team collaboration",
		team_plan_feature_6: "Priority support",
		company_plan_title: "Company Plan",
		company_badge: "COMPANY",
		custom_pricing: "Custom pricing",
		company_plan_feature_1: "Custom solutions",
		company_plan_feature_2: "Unlimited data",
		company_plan_feature_3: "Custom integrations",
		company_plan_feature_4: "Dedicated support",
		contact_us_button: "Contact Us",
		payment_method_title: "Payment Method",
		no_payment_method_added: "No payment method added yet.",
		add_payment_method_button: "Add Payment Method",
		invoice_history_title: "Invoice History",
		invoice_column_title: "Invoice",
		date_column_title: "Date",
		status_column_title: "Status",
		amount_column_title: "Amount",
		plan_column_title: "Plan",
		actions_column_title: "Actions",
		status_paid: "Paid",
		status_unpaid: "Unpaid",
		free_plan: "Free Plan",
		pro_plan: "Pro Plan",
		avatar_update_success: "Profile picture updated successfully!",
		avatar_update_cancelled: "Profile picture update cancelled.",
		file_must_be_image_error: "The file must be an image.",
		image_size_limit_error: "Image must be less than 5 MB.",
		avatar_delete_success: "Profile picture deleted successfully!",
		save_button: "Save",
		cancel_button: "Cancel",
		start_free_trial_message: "Start your free trial of {days} days",
		plan_features_title: "Features",
		current_language_button: "Current",
		select_language_button: "Select",

		// Projects
		projects: "Projects",
		projects_description: "Manage and organize your visualization projects",
		create_new_project: "Create New Project",
		create_new_project_description: "Add a new project to your dashboard",
		project_name_required: "Project name is required",
		project_added_successfully:
			'Project "{name}" has been created successfully',
		project_updated_successfully: "Project has been updated successfully",
		project_deleted_successfully: "Project has been deleted successfully",
		edit_project: "Edit Project",
		regenerating: "Regenerating...",
		regenerate_schemas: "Regenerate Schemas",
		check_db_connections: "Check DB Connections",
		edit_project_description: "Make changes to your project",
		search_projects: "Search projects...",
		no_search_results: "No projects found for your search.",
		sort_by: "Sort by",
		sort_by_name: "Name",
		sort_by_date: "Date",
		sort_by_favorite: "Favorites",
		switch_to_grid_view: "Switch to grid view",
		switch_to_list_view: "Switch to list view",
		last_modified: "Last modified",
		name: "Name",
		description: "Description",
		create_project: "Create Project",
		filter_by_status: "Filter by status",
		all_statuses: "All statuses",
		active: "Active",
		archived: "Archived",
		change_status: "Change Status",
		set_active: "Set as Active",
		set_archived: "Set as Archived",
		project_status_updated: "Project status updated",
		project_deleted: "Project deleted",
		project_updated: "Project updated",
		project_created: "Project created",
		project_favorited: "Project added to favorites",
		project_unfavorited: "Project removed from favorites",
		archive: "Archive",
		activate: "Activate",
		project_archived: "Project archived",
		project_activated: "Project activated",
		no_projects_yet: "No projects yet",
		start_by_creating_one: "Start by creating one!",
		confirm_delete_project: "Confirm Delete Project",
		confirm_delete_project_description:
			"To confirm deletion, type the project name below",
		account: "Account",
		billing: "Billing",
		plans: "Plans",
		members: "Members",
		notifications: "Notifications",
		api: "API",
		welcome: "Welcome, {name}!",
		make_public: "Make Public",
		make_private: "Make Private",
		// Delete Project Dialog
		project_details: "Project Details",
		project_name: "Project Name",
		action: "Action",
		permanent_deletion: "Permanent deletion",
		impact: "Impact",
		widgets_connections_will_be_lost:
			"All widgets and connections will be lost",
		to_confirm_deletion: "To confirm deletion, type ",
		below: " below",
		type_project_name_to_confirm: "Type the {project_name} to confirm",
		deleting: "Deleting...",
		warning: "Warning:",
		this_will_permanently_delete: "This will permanently delete ",
		this_action_cannot_be_undone:
			" , all its widgets, and database connections. This action cannot be undone.",
		// Share Project Dialog
		could_not_copy_link:
			"Could not copy link. Please make sure the window is focused and try again.",
		failed_to_regenerate_public_link: "Failed to regenerate public link.",
		share: "Share {project}",
		public_dashboard: "Public Dashboard",
		enabled: "Enabled",
		disabled: "Disabled",
		regenerate_link: "Regenerate Link",
		copied: "Copied!",
		copy_public_link: "Copy Public Link",
		close: "Close",
		// project form
		missing_required_data: "Missing required data",
		created_edited_successfully: "Project {action} successfully!",
		an_unexpected_error_occurred:
			"An unexpected error occurred. Please try again later.",
		project_title_required: "Project title is required",
		describe_your_project: "Describe your project",
		updating_project: "Updating project...",
		creating_project: "Creating project...",
		update_project: "Update Project",
		create_project: "Create Project",

		// Notification Section
		notification_settings_title: "Notification Settings",
		notification_settings_description:
			"Manage how you receive notifications for important updates.",
		email_notifications: "Email notifications",
		push_notifications: "Push notifications",
		notification_preferences_saved: "Notification preferences saved",
		notification_preferences_saved_desc:
			"Your notification preferences have been updated.",
		email_notifications_enabled: "Email notifications enabled",
		email_notifications_disabled: "Email notifications disabled",
		push_notifications_enabled: "Push notifications enabled",
		push_notifications_disabled: "Push notifications disabled",
		saving: "Saving...",
		email_notifications_desc: "Receive important updates via email.",
		push_notifications_desc: "Get instant push notifications on your device.",
		security_notifications: "Security alerts",
		security_notifications_desc: "Be notified about security-related activity.",
		security_notifications_enabled: "Security alerts enabled",
		security_notifications_disabled: "Security alerts disabled",
		reset_to_default: "Reset to default",
		last_saved_at: "Last saved at",
		notification_preferences_reset: "Notification preferences reset to default",

		// Database Connections
		database_connections: "Database Connections",
		type: "Type",
		host: "Host",
		port: "Port",
		user: "User",
		password: "Password",
		db_name: "Database Name",
		add_database_connection: "Add Database Connection",
		remove: "Remove",
		at_least_one_database_required:
			"At least one database connection is required.",
		delete_project: "Delete Project",
		remove_connection: "Remove Connection",
		remove_connection_warning:
			"Do you want to remove the connection {connection}?",
		valid_access: "Valid Access",
		invalid_access: "Invalid Access",
		pending: "Pending",
		connection_updated_successfully: "Connection updated successfully!",
		failed_to_save_connection: "Failed to save connection",
		connection_added_successfully: "Connection added successfully!",
		failed_to_add_connection: "Failed to add connection",
		connection_title: "Connection Title",
		database_name: "Database Name",
		change_password: "Change Password",
		current_password_kept: "Current password will be kept",

		// Auth
		continue_with_google: "Continue with Google",
		continue_with_github: "Continue with GitHub",
		login: "Login",
		register: "Register",
		create_account: "Create an account",
		or: "or",
		welcome_back: "Welcome back",
		login_with_oauth: "Login with your Google or GitHub account",
		or_continue_with: "Or continue with",
		sign_up: "Sign up",
		already_have_account: "Already have an account?",

		// Multi-database Widget
		multi_db_badge: "Multi-bases",
		multi_db_badge: "Multi-bases",
		multi_db_widget_config_title: 'Configure the "Multi-database Table" widget',
		multi_db_widget_help_title: "What is this widget for?",
		multi_db_widget_help_1:
			"This widget allows you to display and cross-reference data from several different databases in a single integrated table.",
		multi_db_widget_help_2:
			"Select at least two connections: only tables present in all selected connections will be available for comparison and analysis.",
		multi_db_widget_no_compatible_tables:
			"No compatible tables for the selected connections.",
		multi_db_widget_select_tables: "Select tables",
		multi_db_widget_tables_help:
			"Only tables present in all selected connections are shown below.",
		multi_db_widget_title: "Multi-database Table",
		multi_db_widget_description:
			"This widget allows you to display and cross-reference data from several different databases in a single integrated table. Select compatible connections and tables to view and compare your data in a unified way.",
		multi_db_widget_configure_help:
			"Configure connections and tables from the settings menu to use this multi-database widget.",
		multi_db_widget_loading: "Loading integrated data...",
		multi_db_widget_error: "Error loading integrated data",
		multi_db_widget_no_data: "No data to display.",
		multi_db_widget_search_placeholder: "Search in {{table}}",

		// Connections, Schemas, Widgets, Public, Private, No Description
		connections: "Connections",
		schemas: "Schemas",
		widgets: "Widgets",
		public: "Public",
		private: "Private",
		no_description: "No description",
		open_dashboard: "Open Dashboard",
		setup_required: "Setup Required",
		dashboard_requires_valid_connection:
			"Dashboard requires at least one valid connection with schema",

		// Toasts
		unable_to_load_project_details: "Unable to load project details.",
		user_not_authenticated: "User not authenticated",
		project_deleted_successfully: "Project deleted successfully",
		failed_to_delete_project: "Failed to delete project",
		revalidation_completed:
			"Revalidation completed: {successful}/{total} connections validated",
		revalidation_failed: "Revalidation failed",
		failed_to_revalidate_project_connections:
			"Failed to revalidate project connections",
		schema_regeneration_completed:
			"Schema regeneration completed: {successful}/{total} schemas regenerated",
		schema_regeneration_failed: "Schema regeneration failed",
		project_is_now_public: "{project} is public now",
		project_is_now_private: "{project} is private now",
		failed_to_update_project: "Failed to update project",
		sort_by_name_toast: "Sort by name (A-Z)",
		sort_by_date_toast: "Sort by date (most recent)",
	},
	fr: {
		keep_current_password: "Conserver le mot de passe actuel",
		// Dashboard Layout
		dashboard_loading_project_data: "Chargement des données du projet...",
		dashboard_loading_widgets: "Chargement des widgets...",
		dashboard_error_loading_widgets: "Erreur lors du chargement des widgets",
		dashboard_no_widgets_title:
			"Votre projet {project} n'a pas encore de widgets.",
		dashboard_no_widgets_subtitle: "Commencez à créer votre Vizboard.",
		new_vizboard_coming_soon: "Un nouveau Vizboard arrive bientôt !",
		// Auth/CardWrapper legal and navigation
		by_clicking_continue_agree: "En cliquant sur continuer, vous acceptez nos",
		terms_of_service: "Conditions d'utilisation",
		and: "et",
		privacy_policy: "Politique de confidentialité",
		// WidgetSettingsMenu
		open_widget_settings: "Ouvrir les paramètres du widget",
		edit_widget: "Modifier le widget",
		delete_widget: "Supprimer le widget",
		delete_widget_warning:
			'Cette action est irréversible. Cela supprimera définitivement le widget "{name}" et toutes ses données associées.',
		widget_details: "Détails du widget",
		type: "Type",
		description: "Description",
		no_description: "Aucune description",
		created: "Créé le",
		cancel: "Annuler",
		deleting: "Suppression en cours...",
		delete: "Supprimer",
		refresh_data: "Rafraîchir les données",
		refreshing: "Rafraîchissement...",
		refresh_success: "Données rafraîchies avec succès",
		refresh_error: "Échec du rafraîchissement des données",

		// Toast messages for refresh functionality
		data_refreshed_successfully: "Données rafraîchies avec succès",
		widget_data_updated:
			"Les données du widget ont été mises à jour avec les dernières informations.",
		failed_to_refresh_data: "Échec du rafraîchissement des données",
		refresh_error_try_again:
			"Une erreur s'est produite lors du rafraîchissement des données. Veuillez réessayer.",

		// Multi-database Widget
		multi_db_badge: "Multi-bases",
		multi_db_widget_title: "Tableau multi-bases de données",
		multi_db_widget_loading: "Chargement des données intégrées...",
		multi_db_widget_error: "Erreur lors du chargement des données intégrées",
		multi_db_widget_no_data: "Aucune donnée à afficher.",
		multi_db_widget_search_placeholder: "Rechercher dans {table}",
		columns: "Colonnes",
		search_in: "Rechercher dans {table}",
		// DataTable
		no_results: "Aucun résultat.",
		rows_count: "{filtered} sur {total} ligne(s)",
		page_of: "Page {page} sur {total}",
		rows: "Lignes",
		rows_per_page: "Lignes par page",
		// DatatableWidget
		select_table: "Sélectionner une table",
		no_tables_available: "Aucune table disponible",
		no_tables_configured: "Aucune table configurée pour ce widget.",
		loading_table_data: "Chargement des données du tableau...",
		unable_to_load_data: "Impossible de charger les données.",
		try_again_later: "Veuillez réessayer dans quelques minutes.",
		data_not_found_for_table: "Aucune donnée trouvée pour cette table.",

		// WidgetError component messages
		configuration_incomplete: "Configuration incomplète",
		configure_tables_to_display_data:
			"Configurez les tables pour afficher les données.",
		select_table_to_view_data: "Sélectionnez une table pour voir les données",
		choose_table_from_dropdown: "Choisissez une table dans le menu déroulant.",
		connection_lost: "Vous êtes hors ligne",
		check_internet_connection: "Veuillez vérifier votre connexion Internet.",
		data_fetch_failed_check_connection:
			"Échec de récupération des données. Veuillez vérifier votre connexion.",
		please_wait_while_loading:
			"Veuillez patienter pendant le chargement des données.",
		no_data_available: "Aucune donnée disponible",
		table_contains_no_records: "Cette table ne contient aucun enregistrement.",
		configure_connections_and_tables:
			"Configurez les connexions et les tables pour afficher les données.",

		// Widget error messages for SectionTitle and TextBlock
		unable_to_load_widget: "Impossible de charger le widget",
		widget_data_unavailable:
			"Les données du widget ne sont pas disponibles ou corrompues.",
		widget_title_missing: "Titre du widget manquant",
		configure_widget_title: "Veuillez configurer un titre pour ce widget.",
		widget_content_missing: "Contenu du widget manquant",
		configure_widget_content: "Veuillez configurer le contenu pour ce widget.",
		configure_widget_title_or_description:
			"Veuillez configurer un titre ou une description pour ce widget.",

		// DatatableWidget
		select_table: "Sélectionner une table",
		no_tables_available: "Aucune table disponible",
		no_tables_configured: "Aucune table configurée pour ce widget.",
		loading_table_data: "Chargement des données du tableau...",
		unable_to_load_data: "Impossible de charger les données.",
		try_again_later: "Veuillez réessayer dans quelques minutes.",
		data_not_found_for_table: "Aucune donnée trouvée pour cette table.",
		// DataTable
		no_results: "Aucun résultat.",
		rows_count: "{filtered} sur {total} ligne(s)",
		page_of: "Page {page} sur {total}",
		rows: "Lignes",
		rows_per_page: "Lignes par page",
		// AppSidebar navigation
		layout: "Disposition",
		edit_mode: "Mode édition",
		open_widget_menu:
			"Ouvrir le menu pour ajouter un nouveau widget de type {type}",
		widget_subtypes_menu: "Menu des sous-types de widget {type}",
		select_widget_subtype: "Sélectionner le widget {subtype}",
		reorder_widget: "Réorganiser le widget {name}",
		// ChartConfig widget keys
		chart_widget_title: "Titre du widget",
		chart_widget_description: "Description du widget",
		chart_widget_enter_title:
			"Entrez un titre pour ce widget graphique {chartType}",
		chart_widget_add_optional_description:
			"Ajoutez une description optionnelle pour identifier ce widget graphique {chartType}",
		chart_widget_select_connection: "Sélectionner la connexion",
		chart_widget_select_connection_desc:
			"Sélectionnez la connexion à la base de données qui contient vos données",
		chart_widget_choose_connection_placeholder:
			"Choisissez une connexion à la base de données...",
		chart_widget_no_connections:
			"Aucune connexion à la base de données disponible. Veuillez d'abord configurer une connexion.",
		chart_widget_select_table: "Sélectionner la table",
		chart_widget_select_table_desc:
			"Choisissez la table qui contient les données pour votre graphique",
		chart_widget_choose_table_placeholder: "Sélectionnez une table...",
		chart_widget_no_tables_found: "Aucune table trouvée",
		chart_widget_no_tables_accessible:
			"La connexion sélectionnée ne contient aucune table accessible",
		chart_widget_categories_labels: "Catégories/Étiquettes",
		chart_widget_x_axis_column: "Colonne de l'axe X",
		chart_widget_select_x_axis_column:
			"Sélectionnez la colonne pour l'axe X...",
		// UNUSED/ORPHANED KEYS
		// chart_widget_no_text_columns: "Aucune colonne texte ou date trouvée dans cette table. Vous avez besoin d'au moins une colonne non numérique pour l'axe X.",
		// chart_widget_group_values: "Grouper les valeurs",
		// chart_widget_aggregation_mode: "Mode d'agrégation",
		// chart_widget_sum: "Somme",
		// chart_widget_average: "Moyenne",
		// chart_widget_numeric_columns_selected: "{selected} sur {total} colonnes numériques sélectionnées",
		chart_widget_values: "Valeurs",
		chart_widget_y_axis_columns: "Colonnes de l'axe Y",
		chart_widget_select_y_axis_columns:
			"Sélectionnez une ou plusieurs colonnes numériques pour les valeurs du graphique",
		chart_widget_no_numeric_columns:
			"Aucune colonne numérique trouvée dans cette table. Vous avez besoin d'au moins une colonne numérique pour les valeurs de l'axe Y.",
		chart_widget_numeric_columns_selected:
			"{selected} sur {total} colonnes numériques sélectionnées",
		chart_widget_group_values: "Grouper les valeurs",
		chart_widget_aggregation_mode: "Mode d'agrégation",
		chart_widget_sum: "Somme",
		chart_widget_average: "Moyenne",
		chart_widget_cancel: "Annuler",
		chart_widget_update_chart: "Mettre à jour le graphique {chartType}",
		chart_widget_create_chart: "Créer le graphique {chartType}",
		chart_widget_required: "Requis",
		chart_widget_numeric: "Numérique",
		chart_widget_text: "Texte",
		chart_widget_no_project_selected: "Aucun projet sélectionné",
		chart_widget_loading_config: "Chargement de la configuration...",
		chart_widget_error_loading_dashboard:
			"Erreur lors du chargement des données du tableau de bord : {error}",
		// ColumnFilterDialog keys
		filter_by_label: "Filtrer par",
		filter_reset: "Réinitialiser",
		filter_apply: "Appliquer",
		filter_column: "Filtrer la colonne {column}",
		// Tables pagination
		first_page: "Première Page",
		previous_page: "Page Précédente",
		next_page: "Page Suivante",
		last_page: "Dernière Page",
		// StringFilterUI keys
		string_filter_search: "Rechercher une chaîne...",
		// SelectFilterUI keys
		select_filter_all: "Tous",
		// NumberFilterUI keys
		number_filter_operator: "Opérateur",
		number_filter_eq: "Égal à",
		number_filter_gt: "Supérieur à",
		number_filter_lt: "Inférieur à",
		number_filter_between: "Entre...",
		number_filter_contains: "Contient...",
		number_filter_min: "Min",
		number_filter_max: "Max",
		number_filter_search_substring: "Rechercher une sous-chaîne...",
		number_filter_number: "Nombre...",
		// DateFilterUI keys
		date_filter_label: "Plage de dates",
		// BooleanFilterUI keys
		boolean_filter_all: "Tous",
		boolean_filter_true: "Vrai",
		boolean_filter_false: "Faux",
		// ArrayFilterUI keys
		array_filter_mode: "Mode",
		array_filter_contains_any: "Contient au moins un",
		array_filter_contains_all: "Contient tous",
		array_filter_value_placeholder: "Valeur (séparée par des virgules)",
		// IntegratedDatatableConfigDialog keys
		integrated_datatable_enter_title:
			"Entrez un titre pour ce widget de tableau intégré",
		integrated_datatable_add_optional_description:
			"Ajoutez une description optionnelle pour identifier ce widget de tableau intégré",
		integrated_datatable_select_connections: "Sélectionner les connexions",
		integrated_datatable_choose_connections_desc:
			"Choisissez au moins deux connexions à la base de données à intégrer",
		integrated_datatable_connections_selected:
			"{selected} sur {total} connexions sélectionnées",
		integrated_datatable_select_two_connections:
			"Sélectionnez au moins deux connexions pour continuer",
		integrated_datatable_choose_tables_desc:
			"Choisissez les tables qui existent dans toutes les bases sélectionnées avec des schémas compatibles",
		integrated_datatable_finding_compatible_tables:
			"Recherche des tables compatibles...",
		integrated_datatable_tables_selected:
			"{selected} sur {total} tables compatibles sélectionnées",
		integrated_datatable_update: "Mettre à jour le tableau intégré",
		integrated_datatable_create: "Créer un tableau intégré",
		// DatatableConfig widget keys
		datatable_widget_title: "Titre du widget",
		datatable_required: "Requis",
		datatable_enter_title: "Entrez un titre pour ce widget de données",
		datatable_widget_description: "Description du widget",
		datatable_add_optional_description:
			"Ajoutez une description optionnelle pour identifier ce widget de données",
		datatable_select_connection: "Sélectionner la connexion",
		datatable_select_connection_desc:
			"Sélectionnez la connexion à la base de données qui contient vos données",
		datatable_choose_connection_placeholder:
			"Choisissez une connexion à la base de données...",
		datatable_no_connections:
			"Aucune connexion à la base de données disponible. Veuillez d'abord configurer une connexion.",
		datatable_select_tables: "Sélectionner les tables",
		datatable_select_all: "Tout sélectionner",
		datatable_choose_tables_desc:
			"Choisissez les tables à inclure dans votre widget de données",
		datatable_tables_selected: "tables sélectionnées",
		datatable_no_tables_found: "Aucune table trouvée",
		datatable_no_tables_accessible:
			"La connexion sélectionnée ne contient aucune table accessible",
		datatable_cancel: "Annuler",
		datatable_update: "Mettre à jour le tableau simple",
		datatable_create: "Créer un tableau simple",
		widget_title: "Titre du widget",
		widget_description: "Description du widget",
		enter_title_for_widget: "Entrez un titre pour ce widget",
		add_description_to_help_identify_widget:
			"Ajoutez une description pour identifier ce widget {subtype}",
		add_optional_description_to_help_identify_widget:
			"Ajoutez une description optionnelle pour identifier ce widget {subtype}",
		multiples_datatables: "Tableaux multiples",
		grouped_bar: "Barres groupées",
		area_line: "Ligne de zone",
		stacked_area: "Zone empilée",
		donut: "Donut",
		nested_pie: "Camembert imbriqué",
		tables: "Tables",
		data_tables: "Tableaux de données",
		required: "Requis",
		create: "Créer",
		edit: "Modifier",
		// Common
		settings: "Paramètres",
		select_language: "Sélectionner la langue...",
		search_language: "Rechercher une langue...",
		no_language_found: "Aucune langue trouvée.",
		light_mode: "Mode Clair",
		dark_mode: "Mode Sombre",
		system_theme: "Thème Système",
		dashboard: "Tableau de bord",
		profile: "Profil",
		help_documentation: "Aide & Documentation",
		language: "Langue",

		// Visualizations
		visualizations: "Visualisations",
		add_visualization: "Ajouter une nouvelle visualisation",
		edit_visualization: "Modifier la visualisation",
		delete_visualization: "Supprimer la visualisation",
		copy_link: "Copier le lien",
		visualization_added: "Visualisation ajoutée avec succès",
		visualization_created: 'La visualisation "{name}" a été créée.',
		visualization_deleted: 'La visualisation "{name}" a été supprimée.',
		visualization_updated:
			'La visualisation "{name}" a été renommée en "{newName}".',
		link_copied: "Lien copié",
		link_copied_title: "Lien Copié",
		link_copied_description:
			'Le lien pour "{name}" a été copié dans le presse-papiers.',
		create_visualization: "Créer une visualisation",
		visualization_name: "Nom",
		visualization_type: "Icône",
		delete_visualization_confirm:
			"Êtes-vous sûr de vouloir supprimer {name} ? Cette action est irréversible.",
		visualization_added_title: "Visualisation Ajoutée",
		visualization_deleted_title: "Visualisation Supprimée",
		visualization_updated_title: "Visualisation Mise à Jour",
		visualization_deleted_confirm:
			"Êtes-vous sûr de vouloir supprimer {name} ? Cette action est irréversible.",
		add_visualization_button_tooltip: "Ajouter une visualisation",

		// Chart Types
		chart_types: "Widgets",
		// datatables
		datatables: "Tableaux de données",
		simple_dataTable: "Tableau simple",
		integrated_dataTable: "Tableau intégré",
		// area_charts
		area_charts: "Graphiques à zones",
		basic_area: "Zone simple",
		linear_area: "Zone linéaire",
		step_area: "Zone en escalier",
		// bar_charts
		bar_charts: "Graphiques à barres",
		basic_bar: "Barres simples",
		stacked_bar: "Barres empilées",
		horizontal_bar: "Barres horizontales",
		// line_charts
		line_charts: "Graphiques linéaires",
		basic_line: "Ligne simple",
		linear_line: "Ligne linéaire",
		step_line: "Ligne en escalier",
		// pie_charts
		pie_charts: "Graphiques circulaires",
		basic_pie: "Circulaire simple",
		donut_pie: "Circulaire en anneau",
		stacked_pie: "Circulaire empilé",
		// text_titles
		text_titles: "Textes et titres",
		section_title: "Titre de section",
		text_block: "Bloc de texte",

		// Actions
		save: "Enregistrer",
		cancel: "Annuler",
		delete: "Supprimer",
		edit: "Modifier",
		confirm: "Confirmer",
		are_you_sure: "Êtes-vous sûr ?",
		add: "Ajouter",
		save_changes_button: "Enregistrer les modifications",
		logout_button: "Déconnexion",
		logout_all_button: "Déconnecter tout",
		delete_account_button: "Supprimer le compte",
		next_button: "Suivant",
		verify_change_button: "Vérifier & Changer",

		// Status
		loading: "Chargement...",
		error: "Erreur",
		success: "Succès",

		// Visualization dialogs
		add_visualization_description: "Créer une nouvelle visualisation",
		edit_visualization_description:
			"Modifier les détails de votre visualisation.",

		// Edit Mode
		edit_order_tooltip: "Modifier l'ordre",
		done_editing_tooltip: "Terminer l'édition",
		collapse_text_block: "Réduire le bloc de texte",
		expand_text_block: "Étendre le bloc de texte",
		collapse_chart: "Réduire le graphique",
		expand_chart: "Étendre le graphique",

		// Social Connections
		social_connections: "Connexions Sociales",
		social_connections_description: "Gérez vos connexions de compte social.",
		connect_github_description:
			"Connectez votre compte GitHub pour importer des dépôts et gérer des projets.",
		connect_google_description:
			"Connectez votre compte Google pour accéder à Google Drive et d'autres services.",
		connect: "Connecter",

		// Account Section
		password_change_success: "Mot de passe changé avec succès !",
		password_too_short:
			"Le nouveau mot de passe doit contenir au moins 6 caractères.",
		incorrect_current_password: "Mot de passe actuel incorrect.",
		account_settings_title: "Compte",
		account_settings_description:
			"Gérez les paramètres et les préférences de votre compte.",
		profile_picture_title: "Image de profil",
		user_avatar_alt: "Avatar de l'utilisateur",
		upload_new_picture_button: "Télécharger une nouvelle image",
		delete_picture_button: "Supprimer",
		image_upload_requirements: "PNG, JPEG de moins de 15 Mo",
		full_name_title: "Nom complet",
		first_name_label: "Prénom",
		last_name_label: "Nom",
		full_name_update_success: "Nom complet mis à jour avec succès !",
		contact_email_title: "E-mail de contact",
		contact_email_description:
			"Gérez l'adresse e-mail de votre compte pour les factures.",
		email_label: "E-mail",
		change_email_button: "Changer l'e-mail",
		password_title: "Mot de passe",
		password_description: "Modifiez votre mot de passe actuel.",
		current_password_label: "Mot de passe actuel",
		toggle_password_visibility: "Basculer la visibilité du mot de passe",
		new_password_label: "Nouveau mot de passe",
		update_password_button: "Mettre à jour le mot de passe",
		two_factor_auth_title: "Authentification à deux facteurs (2FA)",
		two_factor_auth_description:
			"Ajoutez une couche de sécurité supplémentaire à votre compte.",
		"2fa_status_label": "Statut",
		"2fa_currently_disabled": "2FA est actuellement désactivée.",
		"2fa_coming_soon": "2FA bientôt disponible !",
		"2fa_enable_instructions":
			"Pour activer la 2FA, vous aurez besoin d'une application d'authentification (par exemple, Google Authenticator, Authy).",
		connected_devices_title: "Appareils connectés",
		connected_devices_description: "Gérez vos sessions et appareils actifs.",
		current_session_label: "Session actuelle",
		current_session_details: "Connecté depuis Chrome sur Windows.",
		logout_current_session_success: "Déconnecté de la session actuelle.",
		other_sessions_label: "Autres sessions",
		no_other_sessions: "Aucune autre session active.",
		logout_all_sessions_success: "Déconnecté de toutes les autres sessions.",
		delete_account_title: "Supprimer le compte",
		delete_account_description:
			"Supprimez définitivement votre compte et toutes vos données.",
		delete_account_warning:
			"La suppression de votre compte est irréversible. Toutes vos données seront définitivement supprimées.",
		account_deletion_coming_soon: "Suppression de compte bientôt disponible !",
		change_email_dialog_title: "Changer l'e-mail",
		verify_email_dialog_title: "Vérifier l'e-mail",
		change_email_dialog_description: "Entrez votre nouvelle adresse e-mail.",
		verify_email_dialog_description:
			"Entrez le code OTP envoyé à votre nouvelle adresse e-mail.",
		new_email_label: "Nouvel e-mail",
		confirm_new_email_label: "Confirmer le nouvel e-mail",
		otp_sent_success: "OTP envoyé à votre nouvel e-mail.",
		emails_do_not_match_or_invalid:
			"Les e-mails ne correspondent pas ou sont invalides.",
		email_change_success: "E-mail changé avec succès !",
		invalid_otp: "OTP invalide.",

		// Billing Section
		loading_billing_information:
			"Chargement des informations de facturation...",
		billing_title: "Facturation",
		billing_description:
			"Gérez votre abonnement et vos détails de facturation.",
		free_plan_title: "Plan Gratuit",
		free_plan_description:
			"Gratuit pour une utilisation individuelle avec les fonctionnalités de visualisation de base. Importez jusqu'à 1 Go de données, 5 visualisations et 1 connexion à la base de données.",
		per_month: "/ mois",
		upgrade_button: "Mettre à niveau",
		choose_your_plan_title: "Choisissez votre plan",
		choose_your_plan_description:
			"Trouvez le plan parfait pour propulser votre parcours de visualisation de données.",
		monthly_billing: "Mensuel",
		yearly_billing: "Annuel",
		two_months_free: "2 mois gratuits",
		free_badge: "GRATUIT",
		per_year: "/ an",
		free_plan_feature_1: "1 projet, 1 base de données",
		free_plan_feature_2: "1 GB of data",
		free_plan_feature_3: "Basic charts",
		current_plan_button: "Plan Actuel",
		most_popular_badge: "Le plus populaire",
		pro_plan_title: "Plan Pro",
		pro_badge: "PRO",
		pro_plan_feature_1: "10 projects, 3 database connections",
		pro_plan_feature_2: "5 GB of data",
		pro_plan_feature_3: "Advanced charts (donut, radar, heatmaps)",
		pro_plan_feature_4: "Cloud backup",
		pro_plan_feature_5: "1 guest collaboration",
		pro_plan_feature_6: "Priority support",
		upgrade_plan_button: "Mettre à niveau le plan",
		team_plan_title: "Plan Équipe",
		team_badge: "ÉQUIPE",
		team_plan_feature_1: "Projets illimités, 10 database connections",
		team_plan_feature_2: "20 GB of data",
		team_plan_feature_3: "Tous les types de graphiques",
		team_plan_feature_4: "Advanced analytics",
		team_plan_feature_5: "Team collaboration",
		team_plan_feature_6: "Priority support",
		company_plan_title: "Plan Entreprise",
		company_badge: "ENTREPRISE",
		custom_pricing: "Sur devis",
		company_plan_feature_1: "Solutions personnalisées",
		company_plan_feature_2: "Données illimitées",
		company_plan_feature_3: "Intégrations personnalisées",
		company_plan_feature_4: "Support dédié",
		contact_us_button: "Nous Contacter",
		payment_method_title: "Méthode de Paiement",
		no_payment_method_added:
			"Aucune méthode de paiement ajoutée pour le moment.",
		add_payment_method_button: "Ajouter une Méthode de Paiement",
		invoice_history_title: "Historique des Factures",
		invoice_column_title: "Facture",
		date_column_title: "Date",
		status_column_title: "Statut",
		amount_column_title: "Montant",
		plan_column_title: "Plan",
		actions_column_title: "Actions",
		status_paid: "Payé",
		status_unpaid: "Impayé",
		free_plan: "Plan Gratuit",
		pro_plan: "Plan Pro",
		avatar_update_success: "Photo de profil mise à jour avec succès !",
		avatar_update_cancelled: "Mise à jour de la photo de profil annulée.",
		file_must_be_image_error: "Le fichier doit être une image.",
		image_size_limit_error: "L'image doit faire moins de 5 Mo.",
		avatar_delete_success: "Photo de profil supprimée avec succès !",
		save_button: "Enregistrer",
		cancel_button: "Annuler",
		start_free_trial_message: "Commencez votre essai gratuit de {days} jours",
		plan_features_title: "Fonctionnalités",
		current_language_button: "Actuel",
		select_language_button: "Sélectionner",

		// Projects
		projects: "Projets",
		projects_description: "Gérez et organisez vos projets de visualisation",
		create_new_project: "Créer un nouveau projet",
		create_new_project_description:
			"Ajouter un nouveau projet à votre tableau de bord",
		project_name_required: "Le nom du projet est requis",
		project_added_successfully: 'Le projet "{name}" a été créé avec succès',
		project_updated_successfully: "Le projet a été mis à jour avec succès",
		project_deleted_successfully: "Le projet a été supprimé avec succès",
		edit_project: "Modifier le projet",
		regenerating: "Regénération...",
		regenerate_schemas: "Régénérer les schémas",
		check_db_connections: "Vérifier les connexions",
		edit_project_description: "Apporter des modifications à votre projet",
		search_projects: "Rechercher des projets...",
		no_search_results: "Aucun projet trouvé pour votre recherche.",
		sort_by: "Trier par",
		sort_by_name: "Nom",
		sort_by_date: "Date",
		sort_by_favorite: "Favoris",
		switch_to_grid_view: "Passer à la vue en grille",
		switch_to_list_view: "Passer à la vue en liste",
		last_modified: "Dernière modification",
		name: "Nom",
		description: "Description",
		create_project: "Créer le projet",
		filter_by_status: "Filtrer par statut",
		all_statuses: "Tous les statuts",
		active: "Actif",
		archived: "Archivé",
		change_status: "Changer le Statut",
		set_active: "Définir comme Actif",
		set_archived: "Définir comme Archivé",
		project_status_updated: "Statut du projet mis à jour",
		project_deleted: "Projet supprimé",
		project_updated: "Projet mis à jour",
		project_created: "Projet créé",
		project_favorited: "Projet ajouté aux favoris",
		project_unfavorited: "Projet retiré des favoris",
		archive: "Archiver",
		activate: "Activer",
		project_archived: "Projet archivé",
		project_activated: "Projet activé",
		no_projects_yet: "Aucun projet pour l'instant",
		start_by_creating_one: "Commencez par en créer un !",
		confirm_delete_project: "Confirmer la suppression du projet",
		confirm_delete_project_description:
			"Pour confirmer la suppression, saisissez le nom du projet ci-dessous :",
		account: "Compte",
		billing: "Facturation",
		plans: "Plans",
		members: "Membres",
		notifications: "Notifications",
		api: "API",
		welcome: "Bienvenue, {name}!",
		make_public: "Rendre public",
		make_private: "Rendre privé",
		// Delete Project Dialog
		project_details: "Détails du projet",
		project_name: "Nom du projet",
		action: "Action",
		permanent_deletion: "Suppression définitive",
		impact: "Impact",
		widgets_connections_will_be_lost:
			"Tous les widgets et connexions seront perdus",
		to_confirm_deletion: "Pour confirmer la suppression, saisissez ",
		below: " ci-dessous",
		type_project_name_to_confirm: "Saisissez {project_name} pour confirmer",
		deleting: "Suppression en cours...",
		warning: "Attention:",
		this_will_permanently_delete: "Ceci supprimera définitivement ",
		this_action_cannot_be_undone:
			", tous ses widgets et ses connexions à la base de données. Cette action est irréversible.",
		// Share Project Dialog
		could_not_copy_link:
			"Impossible de copier le lien. Veuillez vous assurer que la fenêtre est active et réessayer.",
		failed_to_regenerate_public_link:
			"Échec de la régénération du lien public.",
		share: "Partager {project}",
		public_dashboard: "Tableau de bord public",
		enabled: "Activé",
		disabled: "Désactivé",
		regenerate_link: "Régénérer le lien",
		copied: "Copié !",
		copy_public_link: "Copier le lien public",
		close: "Fermer",
		// project form
		missing_required_data: "Données requises manquantes",
		created_edited_successfully: "Projet {action} terminé avec succès !",
		an_unexpected_error_occurred:
			"Une erreur inattendue s'est produite. Veuillez réessayer ultérieurement.",
		project_title_required: "Le titre du projet est obligatoire",
		describe_your_project: "Décrivez votre projet",
		updating_project: "Mise à jour du projet...",
		creating_project: "Création du projet...",
		update_project: "Mettre à jour le projet",
		create_project: "Créer un projet",

		// Notification Section
		notification_settings_title: "Paramètres de notification",
		notification_settings_description:
			"Gérez la façon dont vous recevez les notifications pour les mises à jour importantes.",
		email_notifications: "Notifications par e-mail",
		push_notifications: "Notifications push",
		notification_preferences_saved: "Préférences de notification enregistrées",
		notification_preferences_saved_desc:
			"Vos préférences de notification ont été mises à jour.",
		email_notifications_enabled: "Notifications e-mail activées",
		email_notifications_disabled: "Notifications e-mail désactivées",
		push_notifications_enabled: "Notifications push activées",
		push_notifications_disabled: "Notifications push désactivées",
		saving: "Enregistrement...",
		email_notifications_desc:
			"Recevez des mises à jour importantes par e-mail.",
		push_notifications_desc:
			"Recevez des notifications push instantanées sur votre appareil.",
		security_notifications: "Alertes de sécurité",
		security_notifications_desc:
			"Soyez averti des activités liées à la sécurité.",
		security_notifications_enabled: "Alertes de sécurité activées",
		security_notifications_disabled: "Alertes de sécurité désactivées",
		reset_to_default: "Réinitialiser par défaut",
		last_saved_at: "Dernière sauvegarde à",
		notification_preferences_reset:
			"Préférences de notification réinitialisées par défaut",

		// Database Connections
		database_connections: "Connexions à la base de données",
		type: "Type",
		host: "Hôte",
		port: "Port",
		user: "Utilisateur",
		password: "Mot de passe",
		db_name: "Nom de la base",
		add_database_connection: "Ajouter une connexion à la base de données",
		remove: "Supprimer",
		at_least_one_database_required:
			"Au moins une connexion à une base de données est requise.",
		delete_project: "Supprimer le projet",
		remove_connection: "Retirer la connexion",
		remove_connection_warning: "Voulez-vous retirer la connexion {connection}?",
		valid_access: "Accès valide",
		invalid_access: "Accès non valide",
		pending: "En attente",
		connection_updated_successfully: "Connexion mise à jour avec succès !",
		failed_to_save_connection: "Échec de l'enregistrement de la connexion",
		connection_added_successfully: "Connexion ajoutée avec succès !",
		failed_to_add_connection: "Échec de l'ajout de la connexion",
		connection_title: "Titre de la connexion",
		database_name: "Base de donnée",
		change_password: "Changer le mot de passe",
		current_password_kept: "Le mot de passe actuel sera conservé",

		// Auth
		continue_with_google: "Continuer avec Google",
		continue_with_github: "Continuer avec GitHub",
		login: "Connexion",
		register: "Inscription",
		create_account: "Créer un compte",
		or: "ou",
		welcome_back: "Bon retour",
		login_with_oauth: "Connectez-vous avec Google ou GitHub",
		or_continue_with: "Ou continuez avec",
		sign_up: "S'inscrire",
		already_have_account: "Vous avez déjà un compte ?",

		// Multi-database Widget
		multi_db_widget_config_title:
			"Configurer le widget « Tableau multi-bases de données »",
		multi_db_widget_help_title: "À quoi sert ce widget ?",
		multi_db_widget_help_1:
			"Ce widget vous permet d'afficher et de croiser des données provenant de plusieurs bases de données différentes, dans un seul tableau intégré.",
		multi_db_widget_help_2:
			"Sélectionnez au moins deux connexions : seules les tables présentes dans toutes les connexions seront disponibles pour comparaison et analyse.",
		multi_db_widget_no_compatible_tables:
			"Aucune table compatible pour les connexions sélectionnées.",
		multi_db_widget_select_tables: "Sélectionnez les tables",
		multi_db_widget_tables_help:
			"Seules les tables présentes dans toutes les connexions sélectionnées sont affichées ci-dessous.",
		multi_db_widget_title: "Tableau multi-bases de données",
		multi_db_widget_description:
			"Ce widget permet d'afficher et de croiser des données provenant de plusieurs bases de données différentes, dans un seul tableau intégré. Sélectionnez les connexions et les tables compatibles pour visualiser et comparer vos données de façon unifiée.",
		multi_db_widget_configure_help:
			"Configurez les connexions et tables depuis le menu de configuration pour utiliser ce widget multi-bases.",
		multi_db_widget_loading: "Chargement des données intégrées...",
		multi_db_widget_error: "Erreur lors du chargement des données intégrées",
		multi_db_widget_no_data: "Aucune donnée à afficher.",
		multi_db_widget_search_placeholder: "Rechercher dans {{table}}",

		// Connections, Schemas, Widgets, Public, Private, No Description
		connections: "Connexions",
		schemas: "Schémas",
		widgets: "Widgets",
		public: "Public",
		private: "Privé",
		no_description: "Aucune description",
		open_dashboard: "Ouvrir Dashboard",
		setup_required: "Configuration Requise",
		dashboard_requires_valid_connection:
			"Le dashboard nécessite au moins une connexion valide avec schéma",

		// Toasts
		unable_to_load_project_details:
			"Impossible de charger les détails du projet.",
		user_not_authenticated: "Utilisateur non authentifié",
		project_deleted_successfully: "Projet supprimé avec succès",
		failed_to_delete_project: "Échec de la suppression du projet",
		revalidation_completed:
			"Revalidation terminée: {successful}/{total} connexions validées",
		revalidation_failed: "Échec de la revalidation",
		failed_to_revalidate_project_connections:
			"Échec de la revalidation des connexions du projet",
		schema_regeneration_completed:
			"Régénération du schéma terminée: {successful}/{total} schémas régénérés",
		schema_regeneration_failed: "Échec de la régénération du schéma",
		project_is_now_public: "{project} est désormais public",
		project_is_now_private: "{project} est désormais privé",
		failed_to_update_project: "Échec de la mise à jour du projet",
		sort_by_name_toast: "Trier par nom (A-Z)",
		sort_by_date_toast: "Trier par date (la plus récente)",
	},
}

const LanguageContext = createContext<LanguageContextType | undefined>(
	undefined
)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
	const [language, setLanguageState] = useState<Language>("en")
	const [mounted, setMounted] = useState(false)

	// Handle client-side language detection after mount
	useEffect(() => {
		const savedLanguage = localStorage.getItem("language")
		if (savedLanguage && (savedLanguage === "en" || savedLanguage === "fr")) {
			setLanguageState(savedLanguage as Language)
		} else {
			const browserLanguage = navigator.language.split("-")[0]
			if (browserLanguage === "fr") {
				setLanguageState("fr")
			}
		}
		setMounted(true)
	}, [])

	const handleSetLanguage = (lang: Language) => {
		setLanguageState(lang)
		localStorage.setItem("language", lang)
	}

	const t = (key: TranslationKey, params?: Record<string, string>) => {
		const translation = translations[language][key]
		if (!translation) {
			console.warn(
				`Translation key "${key}" not found for language "${language}"`
			)
			return key
		}
		if (params) {
			return Object.entries(params).reduce((acc, [k, value]) => {
				return acc.replace(new RegExp(`\\{${k}\\}`, "g"), value)
			}, translation)
		}
		return translation
	}

	// Prevent flash of wrong language by not rendering until mounted
	if (!mounted) {
		return null
	}

	return (
		<LanguageContext.Provider
			value={{ language, setLanguage: handleSetLanguage, t }}>
			{children}
		</LanguageContext.Provider>
	)
}

export function useLanguage() {
	const context = useContext(LanguageContext)
	if (context === undefined) {
		throw new Error("useLanguage must be used within a LanguageProvider")
	}
	return context
}
