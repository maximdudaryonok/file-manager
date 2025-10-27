import readline from 'node:readline';
import os from 'node:os';

export default function startShell(username) {
    const rl = readline.createInterface(
        {
            input: process.stdin,
            output: process.stdout,
            prompt: 'You:',
        }
    )

    const homeDir = os.homedir();
    let currentDir = homeDir;

    console.log(`Welcome to the File Manager, ${username}!`);
    printDir();
    rl.prompt();

    rl.on('line', async (line) => {
        const trimmed = line.trim();

       if (trimmed === '.exit') return exitShell();
        printDir();
    })

    rl.on('SIGINT', exitShell);

    function printDir() {
        console.log(`You are currently in ${currentDir}`);
    }

    function exitShell() {console.log(`Thank you for using File Manager, ${username}, goodbye!`);
        rl.close();
        process.exit(0);
    }

}