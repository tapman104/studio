# **App Name**: 4Ucare

## Core Features:

- User Authentication: Implement user authentication with email and password using Firebase Authentication.
- Role-Based Redirection: Automatically redirect users to their respective dashboards (admin, staff, customer) after login based on their role stored in Firestore. Includes useRedirectByRole hook.
- Data Management: Create, read, update, and delete services in Firestore.
- Order Management: Allow customers to create and view orders; allow staff and admins to view and manage orders. This includes a dashboard to visualize each role.

## Style Guidelines:

- Primary color: A calm and reliable blue (#4285F4) to instill trust and efficiency in the dashboard environment. Its versatile nature makes it appropriate across various user roles.
- Background color: A soft, light blue (#E3F2FD), desaturated to provide a non-intrusive backdrop that enhances the visibility of dashboard elements and ensures a comfortable viewing experience.
- Accent color: An analogous violet (#90CAF9) to complement the primary blue. It adds depth and aids in distinguishing interactive elements such as buttons and notifications from the rest of the interface.
- Font pairing: 'Inter' for headlines (sans-serif) and 'PT Sans' for body (sans-serif), ensures readability and a modern user experience, catering to a wide array of users and data presentation needs.
- Use a consistent set of simple, outline-style icons to represent different functions and data types within the dashboards. Icons should be clear and easily understandable.
- Employ a clean and structured layout with clear sections for data display and user controls. Prioritize easy navigation between dashboard sections.
- Implement subtle transitions and feedback animations to enhance user interaction, such as button hover effects or loading indicators. Ensure animations are smooth and non-distracting.