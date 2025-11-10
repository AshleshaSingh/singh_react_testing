# Testing Strategy & Learnings

I designed the test suite to check both the utility functions and the React component behavior of the shopping cart application. I tested the utility functions with Vitest to ensure they worked correctly and handled edge cases. Each function was organized under `describe` blocks, using assertions like `toBe`, `toEqual`, and `toBeCloseTo` to verify calculations for subtotal, discount tiers (49.99, 50, 100), tax, and total.

For the React component, I used React Testing Library and `userEvent` to simulate real interactions, such as adding, removing, updating, and clearing items. These integration tests confirmed that UI updates and calculated totals stayed consistent. The overall coverage was over **90%**, which showed the reliability of both the logic and the interface. This project taught me how well-organized unit and integration testing can improve code confidence, readability, and long-term maintainability.
