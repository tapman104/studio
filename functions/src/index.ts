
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

  const {action, status, description} = data;
  const userId = context.auth.uid;
  const ipAddress = context.rawRequest.ip;

  if (!action || !status || !description) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The function must be called with 'action', 'status', and 'description' arguments.",
    );
  }

  try {
    await db.collection("activity").add({
      userId,
      action,
      status,
      description,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      ipAddress,
    });
    return {result: "Activity logged successfully."};
  } catch (error) {
    console.error("Error logging activity:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Failed to log activity.",
    );
  }
});

    