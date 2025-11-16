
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

  const { action, status, details } = data;
  const userId = context.auth.uid;
  const userEmail = context.auth.token.email;
  const ipAddress = context.rawRequest.ip;


  // Validate required fields
  if (!action || typeof action !== "string") {
    throw new functions.https.HttpsError(
      "invalid-argument", "The 'action' argument is required and must be a string.",
    );
  }
  if (!status || !["success", "failed", "info"].includes(status)) {
    throw new functions.https.HttpsError(
      "invalid-argument", "The 'status' argument must be 'success', 'failed', or 'info'.",
    );
  }
  if (!details || typeof details !== "object") {
    throw new functions.https.HttpsError(
      "invalid-argument", "The 'details' argument must be an object.",
    );
  }


  try {
    await db.collection("activity").add({
      userId,
      userEmail,
      action,
      status,
      details,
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
