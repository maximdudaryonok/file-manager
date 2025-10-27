import  startShell  from './cli/shell.js';
import readline from "node:readline";

const args = process.argv.slice(2);
const usernameArg = args.find(arg => arg.startsWith('--username'));

if (usernameArg) {
    const username = usernameArg.split('=')[1];
    startShell(username);
    console.log('Please Enter your name');
    process.exit(1);
} else {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: 'You:'
    })
    enterName(rl);
}

function enterName(rl) {
    rl.question('Please Enter your name.\n', (answer) => {
        const trimmedAnswer = answer.trim();

        if (!trimmedAnswer) {
            console.log('Name can not be empty. Try again..');

            return enterName(rl)
        }

        rl.close();
        startShell(trimmedAnswer);
    })
}

