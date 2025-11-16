
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

// A callable function to log activities securely from the client.
export const logActivity = functions.https.onCall(async (data, context) => {
  // Ensure the user is authenticated.
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated.",
    );
  }

  const {action, status, description, details} = data;
  const userId = context.auth.uid;
  const ipAddress = context.rawRequest.ip;

  // Use description if available, otherwise fall back to details.
  const logDescription = description || details;

  // Validate required fields
  if (!action || typeof action !== "string" || action.length > 100) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The 'action' argument must be a string up to 100 characters.",
    );
  }
  if (!status || (status !== "success" && status !== "failed")) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The 'status' argument must be either 'success' or 'failed'.",
    );
  }
  if (!logDescription || typeof logDescription !== "string" || logDescription.length > 500) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "A 'description' or 'details' argument must be a string up to 500 characters.",
    );
  }


  try {
    await db.collection("activity").add({
      userId,
      action,
      status,
      description: logDescription, // Always save to the description field
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      ipAddress: ipAddress || "N/A",
    });
    return {result: "Activity logged successfully."};
  } catch (error) {
    console.error("Error logging activity:", error);
    // This helps in debugging but doesn't expose internal details to the client.
    throw new functions.https.HttpsError(
      "internal",
      "An internal error occurred while trying to log the activity.",
    );
  }
});
