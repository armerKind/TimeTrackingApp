from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    context = browser.new_context(record_video_dir="videos/")
    page = context.new_page()
    page.goto("http://localhost:8000")

    # Wait for React to render
    page.wait_for_selector("text=Time Tracking")

    # Switch to Projects tab
    page.click("text=Projects")
    page.wait_for_selector("text=New Project")

    page.screenshot(path="screenshot.png")

    context.close()
    browser.close()

with sync_playwright() as playwright:
    run(playwright)
