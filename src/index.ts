import ffmpeg from 'fluent-ffmpeg';

// ffmpeg-static автоматически находит путь к бинарнику ffmpeg внутри node_modules
import ffmpegPath from 'ffmpeg-static';
import * as path from 'path';

// Указываем библиотеке, где лежит движок
if (ffmpegPath) {
    ffmpeg.setFfmpegPath(ffmpegPath);
}

export const mergeMp3Files = (
    files: string[],     // Массив путей к файлам ['part1.mp3', 'part2.mp3']
    outputFile: string   // Куда сохранить 'full_mix.mp3'
): Promise<string> => {

    return new Promise((resolve, reject) => {
        const command = ffmpeg();

        // Добавляем все файлы по очереди
        files.forEach((file) => {
            command.input(file);
        });

        command
            .on('error', (err) => {
                console.error('Ошибка склейки:', err.message);
                reject(err);
            })
            .on('end', () => {
                console.log('Склейка завершена!');
                resolve(outputFile);
            })
            // Магия одной командой:
            .mergeToFile(outputFile, path.dirname(outputFile));
    });
};

// --- Запуск ---
(async () => {
    const file1 = path.resolve('./assets/meditation-1.mp3');
    const file2 = path.resolve('./assets/meditation-2.mp3');
    const result = path.resolve('./result.mp3');

    try {
        await mergeMp3Files([file1, file2], result);
    } catch (e) {
        console.error(e);
    }
})();