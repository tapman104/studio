'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';
import { checkUserInAuth, checkUserInFirestore, createMissingUserDoc } from '@/lib/firebase/firestore.client';
import { User } from '@/types';

// A simple component to render user data
const UserDataDisplay = ({ title, data }: { title: string; data: any | null }) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                {data ? (
                    <pre className="p-4 bg-muted rounded-md text-sm overflow-x-auto">
                        {JSON.stringify(data, null, 2)}
                    </pre>
                ) : (
                    <p className="text-muted-foreground">No data found.</p>
                )}
            </CardContent>
        </Card>
    )
}

export default function UserDebugTool() {
  const [uid, setUid] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authData, setAuthData] = useState<any | null>(null);
  const [firestoreData, setFirestoreData] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);
  const { toast } = useToast();

  const handleCheckUser = async () => {
    if (!uid) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please enter a User ID (UID).' });
        return;
    }
    setIsLoading(true);
    setChecked(false);
    try {
        const [authResult, firestoreResult] = await Promise.all([
            checkUserInAuth(uid),
            checkUserInFirestore(uid),
        ]);
        setAuthData(authResult);
        setFirestoreData(firestoreResult);
        setChecked(true);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error Checking User', description: error.message || 'An unexpected error occurred.' });
    } finally {
        setIsLoading(false);
    }
  };

  const handleCreateDoc = async () => {
    if (!authData) {
        toast({ variant: 'destructive', title: 'Error', description: 'No Auth data available to create Firestore document.' });
        return;
    }
    setIsLoading(true);
    try {
        await createMissingUserDoc(uid, authData.email, authData.displayName);
        toast({ title: 'Success', description: 'Firestore document created successfully. Please check again.' });
        // Re-check after creation
        await handleCheckUser();
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Creation Failed', description: error.message || 'Could not create Firestore document.' });
    } finally {
        setIsLoading(false);
    }
  }

  const showFixButton = checked && authData && !firestoreData;

  return (
    <div className="space-y-6 max-w-4xl">
        <Card>
            <CardHeader>
                <CardTitle>Enter User ID</CardTitle>
                <CardDescription>Enter the UID of the user you want to check.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
                <Input 
                    value={uid}
                    onChange={(e) => setUid(e.target.value)}
                    placeholder="Enter User ID (UID) from Firebase Authentication"
                    className="flex-grow"
                />
                <Button onClick={handleCheckUser} disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Check User
                </Button>
            </CardContent>
        </Card>

        {checked && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <UserDataDisplay title="Firebase Authentication Record" data={authData} />
                <UserDataDisplay title="Firestore Database Record (/users)" data={firestoreData} />
            </div>
        )}

        {showFixButton && (
             <Alert variant="destructive">
                <ExclamationTriangleIcon className="h-4 w-4" />
                <AlertTitle>Discrepancy Found!</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                    <p>User exists in Authentication but is missing a document in Firestore. This will prevent them from appearing in user lists.</p>
                    <Button onClick={handleCreateDoc} disabled={isLoading} variant="secondary">
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                       Create Firestore Doc
                    </Button>
                </AlertDescription>
            </Alert>
        )}
    </div>
  );
}
