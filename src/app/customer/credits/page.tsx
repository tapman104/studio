
export default function CustomerCreditsPage() {
    return (
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">My Credits</h1>
        <p className="text-muted-foreground mb-6">Your available store credits.</p>
        <div className="text-center p-8 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">You have no credits available.</p>
        </div>
      </div>
    );
  }
  