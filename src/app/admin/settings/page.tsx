
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [footerDescription, setFooterDescription] = useState("© 2024 4u care. All rights reserved.");
  const [footerLinks, setFooterLinks] = useState("Privacy Policy\nTerms of Service");
  const [facebookUrl, setFacebookUrl] = useState("https://facebook.com/your-page");
  const [instagramUrl, setInstagramUrl] = useState("https://instagram.com/your-profile");
  const [linkedinUrl, setLinkedinUrl] = useState("https://linkedin.com/company/your-company");
  const [twitterUrl, setTwitterUrl] = useState("https://twitter.com/your-handle");

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your footer settings have been updated.",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Site Configuration</h1>
        <p className="text-muted-foreground">Manage your website's general settings, contact information, and footer content.</p>
      </div>

      <Tabs defaultValue="footer" className="w-full">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="contact">Contact &amp; Social</TabsTrigger>
          <TabsTrigger value="legal">Legal Pages</TabsTrigger>
          <TabsTrigger value="footer">Footer</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>General site settings will be managed here.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle>Contact &amp; Social</CardTitle>
              <CardDescription>Contact and social media settings will be managed here.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="legal">
          <Card>
            <CardHeader>
              <CardTitle>Legal Pages</CardTitle>
              <CardDescription>Legal page settings will be managed here.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="footer">
          <Card>
            <CardHeader>
              <CardTitle>Footer Details</CardTitle>
              <CardDescription>Edit the content of your website's footer.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="footer-description">Footer Description</Label>
                <Textarea 
                  id="footer-description" 
                  value={footerDescription}
                  onChange={(e) => setFooterDescription(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Copyright information or any custom text for the footer.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="footer-links">Footer Links</Label>
                <Textarea 
                  id="footer-links" 
                  value={footerLinks}
                  onChange={(e) => setFooterLinks(e.target.value)}
                />
                 <p className="text-sm text-muted-foreground">
                  Enter one link label per line. The URL will be configured elsewhere.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="facebook-url">Facebook URL</Label>
                  <Input 
                    id="facebook-url" 
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                  />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="instagram-url">Instagram URL</Label>
                  <Input 
                    id="instagram-url" 
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                  />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="linkedin-url">LinkedIn URL</Label>
                  <Input 
                    id="linkedin-url" 
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                  />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="twitter-url">Twitter URL</Label>
                  <Input 
                    id="twitter-url" 
                    value={twitterUrl}
                    onChange={(e) => setTwitterUrl(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Button onClick={handleSave}>Save Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
