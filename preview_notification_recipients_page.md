# Notification Recipients Page Preview

## Layout

```
+------------------------------------------------------+------------------------------------------------+
|                                                      |                                                |
|  Add New Recipient                                   |  Current Recipients                           |
|  ------------------------                            |  ------------------------                      |
|                                                      |                                                |
|  Recipient Name:                                     |  +-------------------------------------------+ |
|  +----------------------------------+                |  | Name | Phone Number | Status | Actions   | |
|  | e.g. Matrimonial Admin          |                |  +-------------------------------------------+ |
|  +----------------------------------+                |  |                                           | |
|                                                      |  | Test  | +919876543210 | [ON]  | [Delete] | |
|  Phone Number:                                       |  | Admin | +919429427319 | [ON]  | [Delete] | |
|  +----------------------------------+                |  |                                           | |
|  | e.g. +919876543210               |                |  +-------------------------------------------+ |
|  +----------------------------------+                |                                                |
|                                                      |                                                |
|  Active: [ON]                                        |                                                |
|                                                      |                                                |
|  [  Add Recipient  ]                                 |                                                |
|                                                      |                                                |
+------------------------------------------------------+------------------------------------------------+
```

## Features

### Left Panel: Add New Recipient Form
- **Recipient Name** - Text field for the name of the recipient
- **Phone Number** - Text field for the phone number (with validation)
- **Active** - Toggle switch to set initial active status (default: ON)
- **Add Recipient Button** - Submits the form and adds a new recipient

### Right Panel: Current Recipients Table
- **Name Column** - Displays the recipient's name
- **Phone Number Column** - Displays the recipient's phone number with phone icon
- **Status Column** - Shows toggle switch to activate/deactivate the recipient
- **Actions Column** - Provides a delete button for removing the recipient

## Interactive Elements
- **Toggle Switches** - Clicking instantly updates the recipient's active status
- **Delete Buttons** - Shows a confirmation dialog before deleting
- **Form Validation** - Ensures proper phone number format and required fields

## Empty State
When no recipients exist, the table area displays:
```
             No notification recipients found.
                 Add a new recipient using the form.
```