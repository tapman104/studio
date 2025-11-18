'use client';

type SummaryFieldProps = {
    label: string;
    value: string;
};

export default function SummaryField({ label, value }: SummaryFieldProps) {
    return (
        <div>
            <p className="text-xs text-white/50">{label}</p>
            <p className="text-sm font-semibold text-white">{value}</p>
        </div>
    );
}
