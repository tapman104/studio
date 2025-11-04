
export default function CustomerTransactionsPage() {
    return (
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">My Transactions</h1>
        <p className="text-muted-foreground mb-6">A log of all your financial transactions.</p>
        <div className="text-center p-8 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">You have no transactions yet.</p>
        </div>
      </div>
    );
  }
  