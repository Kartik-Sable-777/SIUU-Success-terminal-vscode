const vscode = require("vscode");
const path = require("path");
const fs = require("fs");
const { execFile } = require("child_process");

let lastPlayed = 0;

function activate(context) {
    const output = vscode.window.createOutputChannel("Siuuuuu Success");

    output.appendLine("🎉 SIUUUU extension activated!");

    // =====================================================
    // TEST SOUND COMMAND
    // =====================================================

    const testCommand = vscode.commands.registerCommand(
        "siuuuuu.test",
        async () => {
            output.show(true);
            output.appendLine("🧪 Test Sound command triggered.");

            try {
                await playSuccessSound(context, output);
            } catch (error) {
                output.appendLine(`❌ ERROR: ${error.message}`);

                vscode.window.showErrorMessage(
                    `Siuuuuu Sound Error: ${error.message}`
                );
            }
        }
    );

    // =====================================================
    // TOGGLE COMMAND
    // =====================================================

    const toggleCommand = vscode.commands.registerCommand(
        "siuuuuu.toggle",
        async () => {
            const config =
                vscode.workspace.getConfiguration("siuuuuuSuccess");

            const current = config.get("enabled", true);

            await config.update(
                "enabled",
                !current,
                vscode.ConfigurationTarget.Global
            );

            vscode.window.showInformationMessage(
                `Siuuuuu sound ${
                    !current ? "enabled 🔊" : "disabled 🔇"
                }`
            );
        }
    );

    context.subscriptions.push(
        testCommand,
        toggleCommand
    );

    // =====================================================
    // TERMINAL OPEN LISTENER
    // =====================================================

    const terminalListener =
        vscode.window.onDidOpenTerminal((terminal) => {
            output.appendLine(
                `Terminal opened: ${terminal.name}`
            );
        });

    context.subscriptions.push(terminalListener);

    // =====================================================
    // TERMINAL COMMAND COMPLETION
    // =====================================================
    //
    // This uses the actual shell execution result.
    //
    // exitCode === 0  -> SUCCESS -> SIUUUU
    // exitCode !== 0  -> FAILURE -> NO SOUND
    //

    if (vscode.window.onDidEndTerminalShellExecution) {

        const executionListener =
            vscode.window.onDidEndTerminalShellExecution(
                (event) => {

                    const exitCode = event.exitCode;

                    output.appendLine(
                        `Command finished with exit code: ${exitCode}`
                    );

                    // SUCCESS
                    if (exitCode === 0) {

                        output.appendLine(
                            "🎉 SUCCESS! Playing SIUUUU!"
                        );

                        playSuccessSound(
                            context,
                            output
                        ).catch((error) => {

                            output.appendLine(
                                `❌ Sound error: ${error.message}`
                            );

                        });

                    }

                    // FAILURE
                    else {

                        output.appendLine(
                            `❌ FAILED! Exit code: ${exitCode}. No sound.`
                        );
                    }
                }
            );

        context.subscriptions.push(
            executionListener
        );

        output.appendLine(
            "✅ Shell execution listener registered."
        );

    } else {

        output.appendLine(
            "❌ Terminal shell execution API is unavailable."
        );

        vscode.window.showWarningMessage(
            "Siuuuuu: Terminal shell integration is unavailable."
        );
    }

    output.appendLine(
        "Waiting for terminal commands..."
    );
}


// =====================================================
// PLAY SUCCESS SOUND
// =====================================================

function playSuccessSound(context, output) {

    return new Promise((resolve, reject) => {

        const config =
            vscode.workspace.getConfiguration(
                "siuuuuuSuccess"
            );

        const enabled =
            config.get("enabled", true);

        const cooldown =
            config.get("cooldownMs", 3000);

        // =================================================
        // CHECK ENABLED
        // =================================================

        if (!enabled) {

            output.appendLine(
                "🔇 Sound disabled."
            );

            resolve();
            return;
        }

        // =================================================
        // COOLDOWN
        // =================================================

        const now = Date.now();

        if (now - lastPlayed < cooldown) {

            output.appendLine(
                "⏱️ Sound skipped because of cooldown."
            );

            resolve();
            return;
        }

        // =================================================
        // SOUND FILE
        // =================================================

        const soundFile = path.join(
            context.extensionPath,
            "sounds",
            "success.wav"
        );

        output.appendLine(
            `Sound path: ${soundFile}`
        );

        if (!fs.existsSync(soundFile)) {

            const error =
                "success.wav was not found in the sounds folder.";

            output.appendLine(
                `❌ ${error}`
            );

            reject(new Error(error));
            return;
        }

        lastPlayed = now;

        output.appendLine(
            "🔊 Playing success.wav..."
        );

        // =================================================
        // WINDOWS
        // =================================================

        if (process.platform === "win32") {

            const escapedPath =
                soundFile.replace(/'/g, "''");

            const powershellCommand = `
Add-Type -AssemblyName PresentationCore

$player = New-Object System.Windows.Media.MediaPlayer

$player.Open([Uri]'${escapedPath}')

$player.Volume = 1.0

Start-Sleep -Milliseconds 1000

$player.Play()

Start-Sleep -Seconds 30

$player.Stop()

$player.Close()
`;

            execFile(
                "powershell.exe",
                [
                    "-NoProfile",
                    "-NonInteractive",
                    "-Command",
                    powershellCommand
                ],
                (error, stdout, stderr) => {

                    if (error) {

                        output.appendLine(
                            `❌ Playback failed: ${error.message}`
                        );

                        if (stderr) {

                            output.appendLine(
                                `PowerShell: ${stderr}`
                            );
                        }

                        reject(error);
                        return;
                    }

                    output.appendLine(
                        "🔊 SIUUUU sound finished playing!"
                    );

                    resolve();
                }
            );
        }

        // =================================================
        // MACOS
        // =================================================

        else if (process.platform === "darwin") {

            execFile(
                "afplay",
                [soundFile],
                (error) => {

                    if (error) {

                        output.appendLine(
                            `❌ Playback failed: ${error.message}`
                        );

                        reject(error);
                        return;
                    }

                    output.appendLine(
                        "🔊 SIUUUU sound finished playing!"
                    );

                    resolve();
                }
            );
        }

        // =================================================
        // LINUX
        // =================================================

        else {

            execFile(
                "ffplay",
                [
                    "-nodisp",
                    "-autoexit",
                    "-loglevel",
                    "quiet",
                    soundFile
                ],
                (error) => {

                    if (error) {

                        output.appendLine(
                            `❌ Playback failed: ${error.message}`
                        );

                        reject(error);
                        return;
                    }

                    output.appendLine(
                        "🔊 SIUUUU sound finished playing!"
                    );

                    resolve();
                }
            );
        }
    });
}


// =====================================================
// DEACTIVATE
// =====================================================

function deactivate() {}


// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    activate,
    deactivate
};