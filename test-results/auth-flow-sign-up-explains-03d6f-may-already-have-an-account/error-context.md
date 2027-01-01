# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-flow.spec.ts >> sign-up explains that a duplicate email may already have an account
- Location: tests\auth-flow.spec.ts:163:1

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - button "Switch to night mode" [ref=e4]
    - generic [ref=e13]:
      - generic [ref=e14]:
        - generic [ref=e15]: UdyamVeda
        - generic [ref=e16]: India's Business Lifecycle & Growth OS
      - heading "Create your account" [level=1] [ref=e17]
      - paragraph [ref=e18]: Free to start. No credit card needed.
      - link "Sign up with your mobile number instead" [ref=e19] [cursor=pointer]:
        - /url: /v2/en/login
        - generic [aria-hidden] [ref=e21]: →
      - generic [ref=e22]: Or create an account with email
      - generic [ref=e23]:
        - generic [ref=e24]:
          - generic [ref=e25]: Full Name
          - textbox "Full Name" [required] [ref=e26]:
            - /placeholder: Rahul Sharma
            - text: Test User
        - generic [ref=e27]:
          - generic [ref=e28]: Email
          - textbox "Email" [required] [ref=e29]:
            - /placeholder: you@company.com
            - text: test@example.com
        - generic [ref=e30]:
          - generic [ref=e31]: Password
          - textbox "Password" [active] [required] [ref=e32]:
            - /placeholder: Min. 8 characters
            - text: password123
        - button "Get started" [ref=e33]
      - paragraph [ref=e34]:
        - text: Already have an account?
        - link "Sign in" [ref=e35] [cursor=pointer]:
          - /url: /v2/en/login
  - alert [ref=e36]
  - region [ref=e37]:
    - generic [ref=e38]:
      - paragraph [ref=e39]: We use essential cookies to keep you signed in. With your permission, we also use analytics cookies to understand which pages help founders most.
      - generic [ref=e40]:
        - button "Accept analytics" [ref=e41]
        - button "Essential only" [ref=e42]
```