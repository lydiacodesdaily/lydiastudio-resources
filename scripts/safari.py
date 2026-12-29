"""Exercise the local production build with macOS Safari via Apple's driver."""
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

with webdriver.Safari() as browser:
    print(browser.capabilities["browserName"], browser.capabilities["browserVersion"])
    assert browser.capabilities["browserName"].lower() == "safari"
    wait = WebDriverWait(browser, 15)
    js = browser.execute_script
    try:
        browser.get("http://127.0.0.1:3872/")
        # Safari enforces minimum window sizes. Use real CSS viewports inside it.
        for width, height in [(375, 667), (1112, 619)]:
            print("Checking filters", width, height, flush=True)
            frame = js("""
              const frame = document.createElement('iframe');
              frame.width = arguments[0]; frame.height = arguments[1];
              frame.style = 'position:fixed;top:0;left:0;border:0;z-index:2147483647;background:white';
              frame.src = '/'; document.body.append(frame); return frame;
            """, width, height)
            browser.switch_to.frame(frame)
            wait.until(lambda d: d.find_elements(By.CSS_SELECTOR, "h3"))
            browser.find_element(By.CSS_SELECTOR, "summary").click()
            fields = browser.find_elements(By.CSS_SELECTOR, "select")
            assert len(fields) == 3
            for field in fields:
                for y in (32, height - 52):
                    js("""
                      const r = arguments[0].getBoundingClientRect();
                      window.scrollBy({top:r.top+r.height/2-arguments[1],behavior:'instant'});
                    """, field, y)
                    wait.until(lambda d: js("""
                      const el = arguments[0], r = el.getBoundingClientRect();
                      return [r.left+28,r.left+r.width/2,r.right-20].every(x =>
                        el.contains(document.elementFromPoint(x,r.top+r.height/2)));
                    """, field), "Filter covered or off screen")
            search = browser.find_element(By.CSS_SELECTOR, 'input[placeholder^="Search"]')
            search.send_keys("unmatched-resource-00891")
            wait.until(lambda d: not d.find_elements(By.CSS_SELECTOR, "h3"))
            browser.find_element(By.XPATH, "//button[normalize-space()='Clear filters and start over']").click()
            wait.until(lambda d: d.find_elements(By.CSS_SELECTOR, "h3"))
            assert search.get_attribute("value") == ""
            browser.switch_to.default_content()
            js("arguments[0].remove()", frame)
    except Exception:
        browser.save_screenshot("safari-failure.png")
        raise
