import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    const taskProvider = vscode.tasks.registerTaskProvider('wait', {
        provideTasks: () => {
            const customExecutionTask = new vscode.Task(
                { type: 'wait' },
                vscode.TaskScope.Workspace,
                'Wait for 30 seconds (Custom)',
                'wait',
                new vscode.CustomExecution(async (): Promise<vscode.Pseudoterminal> => {
                    return new WaitPseudoterminal();
                })
            );

            const shellCommand = process.platform === 'win32' ? 'timeout /T 30' : 'sleep 30';
            const shellExecutionTask = new vscode.Task(
                { type: 'wait' },
                vscode.TaskScope.Workspace,
                'Wait for 30 seconds (Shell)',
                'wait',
                new vscode.ShellExecution(shellCommand)
            );

            return [customExecutionTask, shellExecutionTask];
        },
        resolveTask(_task: vscode.Task): vscode.Task | undefined {
            return undefined;
        }
    });
	context.subscriptions.push(taskProvider);
}

class WaitPseudoterminal implements vscode.Pseudoterminal {
    private writeEmitter = new vscode.EventEmitter<string>();
    onDidWrite: vscode.Event<string> = this.writeEmitter.event;

    private closeEmitter = new vscode.EventEmitter<void>();
    onDidClose?: vscode.Event<void> = this.closeEmitter.event;

    open(_initialDimensions: vscode.TerminalDimensions | undefined): void {
        let seconds = 30;
        this.writeEmitter.fire(`Task running for ${seconds} seconds...\r\n`);

        const interval = setInterval(() => {
            this.writeEmitter.fire(`${seconds}...\r\n`);
            seconds--;
            if (seconds === 0) {
                clearInterval(interval);
                this.writeEmitter.fire('Task Finished.');
                this.closeEmitter.fire();
            }
        }, 1000);
    }

    close(): void {}
}

export function deactivate() {}


