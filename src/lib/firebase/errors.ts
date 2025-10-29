// Defines a custom error type for Firestore permission errors.
// This allows us to capture rich context about the denied request.

export type SecurityRuleContext = {
    path: string;
    operation: 'get' | 'list' | 'create' | 'update' | 'delete';
    requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
    context: SecurityRuleContext;

    constructor(context: SecurityRuleContext) {
        const { path, operation } = context;
        const message = `
Firestore Security Rules Denied Request:
  - Operation: ${operation.toUpperCase()}
  - Path: ${path}
  
  This error was caught by the application's custom error handler. 
  The full request context is available in the error object.
  Review your Firestore Security Rules to grant the necessary access.
`;
        super(message);
        this.name = 'FirestorePermissionError';
        this.context = context;

        // This is necessary for the custom error to be properly logged in the Next.js dev overlay.
        Object.setPrototypeOf(this, FirestorePermissionError.prototype);
    }
}
