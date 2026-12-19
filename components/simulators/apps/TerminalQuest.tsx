import React, { useState, useEffect, useRef } from 'react';
import { SendIcon } from '../../../constants';

interface GameMessage {
    type: 'user' | 'game' | 'intro';
    text: string;
}

export const TerminalQuest: React.FC = () => {
    const [history, setHistory] = useState<GameMessage[]>([
        {
            type: 'intro',
            text: 'You awaken in a mysterious dimly lit chamber of the Cyber Vault. In the center sits an ancient wooden desk, a heavy iron locked chest, and a worn tapestry on the wall. Your mission: uncover the Cryptographic Master Key.'
        },
        {
            type: 'game',
            text: 'Commands available: `look`, `examine desk`, `examine chest`, `examine tapestry`, `open chest`, `take key`, `inventory`, `help`.'
        }
    ]);
    const [input, setInput] = useState('');
    const [inventory, setInventory] = useState<string[]>([]);
    const [hasFoundKey, setHasFoundKey] = useState(false);
    const [chestUnlocked, setChestUnlocked] = useState(false);
    
    const inputRef = useRef<HTMLInputElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);
    
    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        const cmd = input.trim();
        if (!cmd) return;

        setHistory(prev => [...prev, { type: 'user', text: cmd }]);
        setInput('');

        const lower = cmd.toLowerCase();
        let reply = "You try that, but nothing happens. Type `help` or `look` to see your surroundings.";

        if (lower === 'help') {
            reply = "Valid commands:\n- `look` (Inspect the whole room)\n- `examine desk` / `search desk`\n- `examine tapestry`\n- `take key`\n- `open chest` / `unlock chest`\n- `inventory`";
        } else if (lower === 'look') {
            reply = `The room is quiet. A solid mahogany desk stands beside an ornate iron chest ${chestUnlocked ? '(unlocked and glowing with a Cryptographic Gem!)' : '(firmly locked)'}. A woven cyber tapestry hangs behind the desk.`;
        } else if (lower.includes('desk')) {
            if (!hasFoundKey) {
                reply = "You search through the compartments of the mahogany desk. Tucked inside an old leather notebook, you discover a gleaming Brass Security Key! Type `take key` to pick it up.";
            } else {
                reply = "The mahogany desk contains blueprints and old technical logs for distributed networks. Nothing else remains inside.";
            }
        } else if (lower.includes('key') || lower.includes('take key') || lower.includes('grab key')) {
            if (hasFoundKey || inventory.includes('Brass Key')) {
                reply = "You already have the Brass Security Key in your inventory!";
            } else {
                setHasFoundKey(true);
                setInventory(prev => [...prev, 'Brass Key']);
                reply = "You pick up the Brass Security Key and add it to your inventory! Now, what about that locked chest?";
            }
        } else if (lower.includes('chest') || lower.includes('box')) {
            if (lower.includes('open') || lower.includes('unlock')) {
                if (chestUnlocked) {
                    reply = "The chest is already open! Inside rests the legendary Sovereign Cryptographic Gem, pulsating with zero-latency encryption.";
                } else if (inventory.includes('Brass Key') || hasFoundKey) {
                    setChestUnlocked(true);
                    setInventory(prev => [...prev, 'Sovereign Cryptographic Gem']);
                    reply = "🎉 CLICK! You turn the Brass Key in the heavy iron lock. The lid springs open with a golden glow! Inside rests the legendary Sovereign Cryptographic Gem! Quest Completed! You are a master architect.";
                } else {
                    reply = "The iron chest is securely locked with a brass padlock. You need to find a key first! Have you searched the desk?";
                }
            } else {
                reply = chestUnlocked 
                    ? "The chest is open, revealing the Sovereign Cryptographic Gem." 
                    : "A heavy iron chest banded with reinforced titanium. It has a keyhole that looks like it fits a small brass key.";
            }
        } else if (lower.includes('tapestry') || lower.includes('rug') || lower.includes('wall')) {
            reply = "The cyber tapestry depicts Anthony Pate II's multi-agent autonomous mesh. Woven into the digital silk is a hint: 'Knowledge lies hidden where contracts are drafted.'";
        } else if (lower === 'inventory' || lower === 'inv') {
            reply = inventory.length === 0 
                ? "Your inventory is currently empty." 
                : `Inventory: [${inventory.join(', ')}]`;
        }

        setTimeout(() => {
            setHistory(prev => [...prev, { type: 'game', text: reply }]);
        }, 150);
    };

    return (
        <div className="bg-black text-slate-300 font-mono h-full flex flex-col p-4 select-none">
            <div className="flex-grow overflow-y-auto pr-4 space-y-3">
                {history.map((msg, i) => (
                    <div key={i}>
                        {msg.type === 'user' && <p className="text-green-400 font-bold">&gt; {msg.text}</p>}
                        {msg.type === 'game' && <p className="whitespace-pre-wrap text-slate-200">{msg.text}</p>}
                        {msg.type === 'intro' && <p className="text-cyan-400 whitespace-pre-wrap font-semibold border-b border-cyan-500/20 pb-2">{msg.text}</p>}
                    </div>
                ))}
                <div ref={scrollRef}></div>
            </div>
            <div className="flex-shrink-0 pt-4 border-t border-white/10">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                    <span className="text-green-400 font-bold">&gt;</span>
                    <input 
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        className="flex-1 bg-transparent border-none outline-none text-slate-200 font-mono text-xs"
                        placeholder="Type a command (e.g. 'look', 'examine desk', 'open chest')..."
                        autoComplete="off"
                    />
                    <button type="submit" className="text-slate-400 hover:text-white transition-colors">
                        <SendIcon className="w-5 h-5"/>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TerminalQuest;
