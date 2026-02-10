
import { Difficulty } from '../types';
import { getQuestions } from './authService';

export interface DefenseOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface Attack {
  id: string;
  name: string;
  category: 'IDENTITY' | 'NETWORK' | 'DATA' | 'CODE';
  icon: string; 
  hint: string;
  options: DefenseOption[];
  imageUrl?: string;
  difficulty?: Difficulty;
}

const FALLBACK_ATTACKS: Attack[] = [
  // EASY
  {
    id: 'hvd-easy-1',
    name: 'Obvious Virus Warning',
    category: 'CODE',
    icon: 'skull',
    difficulty: 'Easy',
    hint: 'A bright red flashing window says your computer is exploding.',
    options: [
      { id: 'e1-c', text: 'Close the browser window immediately', isCorrect: true, explanation: 'Fake virus pop-ups use fear to make you click dangerous links.' },
      { id: 'e1-w1', text: 'Click "Clean Now"', isCorrect: false, explanation: 'Clicking any button on a fake warning usually installs malware.' },
      { id: 'e1-w2', text: 'Call the 1-800 number shown', isCorrect: false, explanation: 'Tech support scams use these numbers to steal your money.' },
      { id: 'e1-w3', text: 'Enter your password to verify', isCorrect: false, explanation: 'Never enter credentials into a suspicious pop-up.' }
    ]
  },
  {
    id: 'hvd-easy-2',
    name: 'Winning Notification',
    category: 'IDENTITY',
    icon: 'zap',
    difficulty: 'Easy',
    hint: 'You won a free iPhone! Just enter your home address.',
    options: [
      { id: 'e2-c', text: 'Ignore and delete the message', isCorrect: true, explanation: 'Unsolicited prize notifications are almost always scams.' },
      { id: 'e2-w1', text: 'Provide a fake address', isCorrect: false, explanation: 'Engaging with scammers confirms your email is active.' },
      { id: 'e2-w2', text: 'Click to see the prize details', isCorrect: false, explanation: 'The link could lead to a drive-by download.' },
      { id: 'e2-w3', text: 'Forward to friends', isCorrect: false, explanation: 'Do not help spread malicious links.' }
    ]
  },
  // MEDIUM
  {
    id: 'hvd-med-1',
    name: 'Suspicious USB Drive',
    category: 'CODE',
    icon: 'skull',
    difficulty: 'Medium',
    hint: 'A "Lost" drive found in the parking lot. Curiosity is the bait.',
    options: [
      { id: 'f1-c', text: 'Turn it in to IT security', isCorrect: true, explanation: 'Plugging in unknown USBs can execute malware instantly before your antivirus even reacts.' },
      { id: 'f1-w1', text: 'Check if there are any resumes on it', isCorrect: false, explanation: 'Even opening a folder can trigger scripts in some operating systems.' },
      { id: 'f1-w2', text: 'Plug it into an old laptop first', isCorrect: false, explanation: 'Unless that laptop is totally air-gapped, it still poses a risk to your network.' },
      { id: 'f1-w3', text: 'Wipe it and use it for your photos', isCorrect: false, explanation: 'Some advanced hardware "Rubber Ducky" attacks simulate a keyboard and work even if wiped.' }
    ]
  },
  {
    id: 'hvd-med-2',
    name: 'Urgent IT Policy Update',
    category: 'DATA',
    icon: 'mail',
    difficulty: 'Medium',
    hint: 'A legitimate-looking email from "IT Support" asks you to sync your files.',
    options: [
      { id: 'm2-c', text: 'Verify the sender address carefully', isCorrect: true, explanation: 'Spoofed internal emails are a common vector for credential theft.' },
      { id: 'm2-w1', text: 'Sync files as requested', isCorrect: false, explanation: 'Unverified syncing can grant attackers access to sensitive company data.' },
      { id: 'm2-w2', text: 'Reply to the email for help', isCorrect: false, explanation: 'Replying to scammers helps them refine their social engineering.' },
      { id: 'm2-w3', text: 'Download the sync tool', isCorrect: false, explanation: 'Sync tools in phishing emails are often remote access trojans.' }
    ]
  },
  // HARD
  {
    id: 'hvd-hard-1',
    name: 'MFA Fatigue Attack',
    category: 'IDENTITY',
    icon: 'key',
    difficulty: 'Hard',
    hint: 'You are receiving dozens of login approval notifications on your phone.',
    options: [
      { id: 'h1-c', text: 'Deny all and report to security', isCorrect: true, explanation: 'Hackers spam MFA requests hoping you will eventually click "Approve" just to stop the notifications.' },
      { id: 'h1-w1', text: 'Approve once to see who it is', isCorrect: false, explanation: 'Approving even once gives the attacker full access to your account.' },
      { id: 'h1-w2', text: 'Turn off your phone for an hour', isCorrect: false, explanation: 'The attacker is still trying; you must report the compromise to IT.' },
      { id: 'h1-w3', text: 'Accept and quickly change password', isCorrect: false, explanation: 'The attacker might be faster than you. Change password WITHOUT accepting.' }
    ]
  },
  {
    id: 'hvd-hard-2',
    name: 'DNS Poisoning Cache',
    category: 'NETWORK',
    icon: 'wifi',
    difficulty: 'Hard',
    hint: 'You typed "bank.com" correctly, but the SSL certificate looks slightly off.',
    options: [
      { id: 'h2-c', text: 'Stop and use a different network', isCorrect: true, explanation: 'DNS poisoning redirects legitimate URLs to malicious IP addresses at the network level.' },
      { id: 'h2-w1', text: 'Click "Ignore Certificate Warning"', isCorrect: false, explanation: 'Certificate warnings are your last line of defense against interception.' },
      { id: 'h2-w2', text: 'Refresh the page until it works', isCorrect: false, explanation: 'Refreshing won\'t fix a poisoned DNS cache on your router.' },
      { id: 'h2-w3', text: 'Login quickly and log out', isCorrect: false, explanation: 'The moment you enter credentials, the attacker has them.' }
    ]
  }
];

// Memory-based tracking for the current session
const usedQuestionIds = new Set<string>();

class HackerDefenderService {
  /**
   * Fetches 4 random questions strictly for the selected difficulty.
   * Ensures zero repetition within a session until the pool is exhausted.
   */
  async getHackerVsDefenderQuestions(difficulty: Difficulty): Promise<Attack[]> {
    console.debug(`[HACKER_DEF] Fetching ${difficulty} Mission Dataset...`);
    
    // 1. Get all candidates for the specific difficulty
    const storedQuestions = getQuestions().filter(q => 
      q.type === 'HACKER_DEF' && 
      q.isEnabled && 
      q.difficulty === difficulty
    );
    
    const mappedStored: Attack[] = storedQuestions.map(q => ({
      id: q.id,
      name: q.text.substring(0, 30) + '...',
      category: 'DATA',
      icon: 'shield',
      difficulty: q.difficulty,
      hint: q.explanation.substring(0, 50) + '...',
      options: q.options.map((opt, i) => ({
        id: `${q.id}-${i}`,
        text: opt,
        isCorrect: i === q.correctIndex,
        explanation: q.explanation
      }))
    }));

    const fallbacks = FALLBACK_ATTACKS.filter(a => a.difficulty === difficulty);
    const fullPool = [...mappedStored, ...fallbacks];

    // 2. Filter out already used questions
    let available = fullPool.filter(a => !usedQuestionIds.has(a.id));

    // 3. Auto-refill logic: If not enough unique questions, reset used IDs for this difficulty context
    if (available.length < 4) {
      console.debug(`[HACKER_DEF] Pool for ${difficulty} exhausted. Resetting history.`);
      // We only clear the IDs that belong to the current difficulty to keep others tracked
      fullPool.forEach(p => usedQuestionIds.delete(p.id));
      available = [...fullPool];
    }

    // 4. Shuffling and selection
    const shuffled = available.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 4);

    // 5. Update session tracking
    selected.forEach(a => usedQuestionIds.add(a.id));

    return selected;
  }

  /**
   * Explicitly clear session history (can be called on game restart).
   */
  resetSession() {
    usedQuestionIds.clear();
  }
}

export const hackerDefenderService = new HackerDefenderService();
