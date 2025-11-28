// import ffmpeg from 'fluent-ffmpeg';
import * as ffmpeg from 'fluent-ffmpeg';
import * as path from 'path';

// 1. Определяем интерфейс для кусочка голоса
interface VoiceClip {
    filePath: string;
    startTimeMs: number; // Время старта в миллисекундах
}

// 2. Функция для создания трека
export const createMeditationTrack = (
    backgroundPath: string,
    voiceClips: VoiceClip[],
    outputPath: string
): Promise<string> => {

    return new Promise((resolve, reject) => {
        const command = ffmpeg();

        // --- Шаг A: Добавляем фоновую музыку (Input 0) ---
        command.input(backgroundPath);

        // --- Шаг B: Подготавливаем фильтры ---
        // Нам нужно собрать сложные фильтры (Complex Filter Graph)
        // Тип any используется, так как строгая типизация фильтров в либе иногда конфликтует,
        // но структура понятна.
        const complexFilters: any[] = [];

        // Массив меток потоков, которые пойдут в финальный микс.
        // Начинаем с '0:a' (аудио канал первого инпута - фона)
        const mixInputs: string[] = ['0:a'];

        // --- Шаг C: Добавляем голоса и настраиваем задержку ---
        voiceClips.forEach((clip, index) => {
            console.info('voice', index)
            // Добавляем файл голоса как новый Input (индексы: 1, 2, 3...)
            command.input(clip.filePath);

            const inputIndex = index + 1; // 0 занят фоном
            const delayedStreamName = `voice_delayed_${index}`;

            // Фильтр задержки (adelay)
            // Создаем поток с именем delayedStreamName
            complexFilters.push({
                filter: 'adelay',
                options: `${clip.startTimeMs}|${clip.startTimeMs}`, // Для стерео (Left|Right)
                inputs: `${inputIndex}:a`,
                outputs: delayedStreamName,
            });

            // Добавляем этот задержанный поток в список для микширования
            mixInputs.push(delayedStreamName);
        });

        // --- Шаг D: Финальный микс (amix) ---
        // Склеиваем фон и все задержанные голоса
        complexFilters.push({
            filter: 'amix',
            options: {
                inputs: mixInputs.length, // Количество входящих потоков
                duration: 'first',        // Длина трека равна длине первого инпута (фона)
                dropout_transition: 2,    // Плавность переходов при исчезновении звуков
            },
            inputs: mixInputs,
        });
        console.info('before')
        // --- Шаг E: Запуск процесса ---
        command
            .complexFilter(complexFilters)
            .outputOptions('-ac', '2') // Принудительно стерео на выходе
            .save(outputPath)
            .on('start', (cmdLine) => {
                console.log('FFmpeg запущен:', cmdLine);
            })
            .on('error', (err) => {
                console.error('Ошибка сведения:', err.message);
                reject(err);
            })
            .on('end', () => {
                console.log(`Готово! Файл сохранен: ${outputPath}`);
                resolve(outputPath);
            });
    });
};

// --- Пример использования ---
(async () => {
    try {
        const bg = path.resolve(__dirname, '../assets/meditation-1.mp3');

        const clips: VoiceClip[] = [
            { filePath: path.resolve(__dirname, '../assets/bing.mp3'), startTimeMs: 0 },
            { filePath: path.resolve(__dirname, '../assets/bing.mp3'), startTimeMs: 15000 }, // 15 сек
            { filePath: path.resolve(__dirname, '../assets/bing.mp3'), startTimeMs: 60000 },     // 1 мин
        ];

        const output = path.resolve(__dirname, '../meditation.mp3');

        await createMeditationTrack(bg, clips, output);

    } catch (error) {
        console.error('Сбой программы:', error);
    }
})();