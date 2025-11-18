'use client';

import { Button } from '@/components/ui/button';
import { BookCopy, Eye, HelpCircle } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ModeSwitcherProps = {
    mode: 'simple' | 'advanced';
    setMode: (mode: 'simple' | 'advanced') => void;
    setHelpVisible: (visible: boolean) => void;
};

export default function ModeSwitcher({ mode, setMode, setHelpVisible }: ModeSwitcherProps) {
    return (
        <div className="flex items-center gap-2">
            <ToggleGroup type="single" value={mode} onValueChange={(value) => { if(value) setMode(value as 'simple' | 'advanced')}} className="border rounded-md p-0.5">
                <ToggleGroupItem value="simple" aria-label="Simple View" className="px-3 py-1 text-xs h-8">
                    <Eye className="h-4 w-4 mr-2" />
                    Simple
                </ToggleGroupItem>
                <ToggleGroupItem value="advanced" aria-label="Advanced View" className="px-3 py-1 text-xs h-8">
                    <BookCopy className="h-4 w-4 mr-2" />
                    Advanced
                </ToggleGroupItem>
            </ToggleGroup>
            <Button variant="ghost" size="icon" onClick={() => setHelpVisible(true)} className="h-9 w-9">
                <HelpCircle className="h-5 w-5" />
            </Button>
        </div>
    );
}
