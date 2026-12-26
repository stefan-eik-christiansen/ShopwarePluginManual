# SecPluginManual

Use this demo to check that an unsaved value survives a visit to the manual.

## Test input

1. Open **Settings → Extensions → Manual test**.
2. In **Settings**, enter a sample value such as `North Sea` in **Test input**.
3. Switch to **Manual** and open [Navigation](chapters/settings.md#navigation).
4. Return to **Settings**. The field should still contain `North Sea`.

![Switch from the input field to the manual and back to the unchanged text](assets/tab-test.png "Test switching tabs")

**Important:** The plugin does not save the text. Reloading or leaving the page clears the field. Use sample data only.

[Troubleshooting](chapters/settings.md#troubleshooting)
