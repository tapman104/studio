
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

  const { actionType, status, details, pageModule, elementTarget } = data;
  const userId = context.auth.uid;
  const deviceIp = context.rawRequest.ip;


  // Validate required fields
  if (!actionType || typeof actionType !== "string") {
    throw new functions.https.HttpsError(
      "invalid-argument", "The 'actionType' argument is required and must be a string.",
    );
  }
  if (!status || !["success", "failed", "info"].includes(status)) {
    throw new functions.https.HttpsError(
      "invalid-argument", "The 'status' argument must be 'success', 'failed', or 'info'.",
    );
  }
  if (!details || typeof details !== "string" || details.length > 500) {
    throw new functions.https.HttpsError(
      "invalid-argument", "A 'details' argument must be a string up to 500 characters.",
    );
  }


  try {
    await db.collection("activity").add({
      userId,
      actionType,
      status,
      details,
      pageModule: pageModule || "N/A",
      elementTarget: elementTarget || "N/A",
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      deviceIp: deviceIp || "N/A",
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
