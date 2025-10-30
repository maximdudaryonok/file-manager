import readline from 'node:readline';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { promisify } from 'node:util';

const pipelineAsync = promisify(pipeline);

export default function startShell(username) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: '-: '
    });

    let currentDir = os.homedir();

    console.log(`Welcome to the File Manager, ${username}!`);
    printDir();
    rl.prompt();

    rl.on('line', async (line) => {
        const [command, ...args] = line.trim().split(' ');

        try {
            switch (command) {
                case 'up': {
                    const parent = path.dirname(currentDir);
                    if (parent !== currentDir) currentDir = parent;
                    break;
                }

                case 'cd': {
                    if (!args[0]) {
                        console.log('Invalid input');
                        break;
                    }
                    const newPath = path.resolve(currentDir, args[0]);
                    try {
                        const stat = await fs.promises.stat(newPath);
                        if (stat.isDirectory()) {
                            currentDir = newPath;
                        } else {
                            console.log('Operation failed');
                        }
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }

                case 'ls': {
                    try {
                        const items = await fs.promises.readdir(currentDir, { withFileTypes: true });
                        const dirs = items.filter(i => i.isDirectory()).map(d => ({ type: 'DIR', name: d.name }));
                        const files = items.filter(i => i.isFile()).map(f => ({ type: 'FILE', name: f.name }));
                        [...dirs.sort((a,b)=>a.name.localeCompare(b.name)), ...files.sort((a,b)=>a.name.localeCompare(b.name))]
                            .forEach(i => console.log(`${i.type}\t${i.name}`));
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }

                case 'cat': {
                    if (!args[0]) {
                        console.log('Invalid input');
                        break;
                    }
                    const filePath = path.resolve(currentDir, args[0]);
                    try {
                        const data = await fs.promises.readFile(filePath, 'utf-8');
                        console.log(data);
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }



                case 'add': {
                    if (!args[0]) {
                        console.log('Invalid input');
                        break;
                    }
                    try {
                        await fs.promises.writeFile(path.join(currentDir, args[0]), '');
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }

                case 'mkdir': {
                    if (!args[0]) {
                        console.log('Invalid input');
                        break;
                    }
                    try {
                        await fs.promises.mkdir(path.join(currentDir, args[0]));
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }

                case 'rn': {
                    if (args.length < 2) {
                        console.log('Invalid input');
                        break;
                    }
                    try {
                        const oldPath = path.resolve(currentDir, args[0]);
                        const newPath = path.join(currentDir, args[1]);
                        await fs.promises.rename(oldPath, newPath);
                        console.log(`File renamed to ${args[1]}`);
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }

                case 'cp': {
                    if (args.length < 2) {
                        console.log('Invalid input');
                        break;
                    }
                    try {
                        const src = path.resolve(currentDir, args[0]);
                        const dest = path.resolve(currentDir, args[1], path.basename(src));
                        await pipelineAsync(fs.createReadStream(src), fs.createWriteStream(dest));
                        console.log('File copied');
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }

                case 'mv': {
                    if (args.length < 2) {
                        console.log('Invalid input');
                        break;
                    }
                    try {
                        const src = path.resolve(currentDir, args[0]);
                        const dest = path.resolve(currentDir, args[1], path.basename(src));
                        await pipelineAsync(fs.createReadStream(src), fs.createWriteStream(dest));
                        await fs.promises.unlink(src);
                        console.log('File moved');
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }

                case 'rm': {
                    if (!args[0]) {
                        console.log('Invalid input');
                        break;
                    }
                    try {
                        await fs.promises.unlink(path.resolve(currentDir, args[0]));
                    } catch {
                        console.log('Operation failed');
                    }
                    break;
                }

                case '.exit':
                    return exitShell();

                default:
                    console.log('Invalid input');
            }
        } catch {
            console.log('Operation failed');
        }

        printDir();
        rl.prompt();
    });

    rl.on('SIGINT', exitShell);

    function printDir() {
        console.log(`\nYou are currently in ${currentDir}`);
    }

    function exitShell() {
        console.log(`\nThank you for using File Manager, ${username}, goodbye!`);
        rl.close();
        process.exit(0);
    }
}
