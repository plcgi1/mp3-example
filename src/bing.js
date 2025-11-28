"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMeditationTrack = void 0;
// import ffmpeg from 'fluent-ffmpeg';
var ffmpeg = require("fluent-ffmpeg");
var path = require("path");
// 2. Функция для создания трека
var createMeditationTrack = function (backgroundPath, voiceClips, outputPath) {
    return new Promise(function (resolve, reject) {
        var command = ffmpeg();
        // --- Шаг A: Добавляем фоновую музыку (Input 0) ---
        command.input(backgroundPath);
        // --- Шаг B: Подготавливаем фильтры ---
        // Нам нужно собрать сложные фильтры (Complex Filter Graph)
        // Тип any используется, так как строгая типизация фильтров в либе иногда конфликтует,
        // но структура понятна.
        var complexFilters = [];
        // Массив меток потоков, которые пойдут в финальный микс.
        // Начинаем с '0:a' (аудио канал первого инпута - фона)
        var mixInputs = ['0:a'];
        // --- Шаг C: Добавляем голоса и настраиваем задержку ---
        voiceClips.forEach(function (clip, index) {
            console.info('voice', index);
            // Добавляем файл голоса как новый Input (индексы: 1, 2, 3...)
            command.input(clip.filePath);
            var inputIndex = index + 1; // 0 занят фоном
            var delayedStreamName = "voice_delayed_".concat(index);
            // Фильтр задержки (adelay)
            // Создаем поток с именем delayedStreamName
            complexFilters.push({
                filter: 'adelay',
                options: "".concat(clip.startTimeMs, "|").concat(clip.startTimeMs), // Для стерео (Left|Right)
                inputs: "".concat(inputIndex, ":a"),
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
                duration: 'first', // Длина трека равна длине первого инпута (фона)
                dropout_transition: 2, // Плавность переходов при исчезновении звуков
            },
            inputs: mixInputs,
        });
        console.info('before');
        // --- Шаг E: Запуск процесса ---
        command
            .complexFilter(complexFilters)
            .outputOptions('-ac', '2') // Принудительно стерео на выходе
            .save(outputPath)
            .on('start', function (cmdLine) {
            console.log('FFmpeg запущен:', cmdLine);
        })
            .on('error', function (err) {
            console.error('Ошибка сведения:', err.message);
            reject(err);
        })
            .on('end', function () {
            console.log("\u0413\u043E\u0442\u043E\u0432\u043E! \u0424\u0430\u0439\u043B \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D: ".concat(outputPath));
            resolve(outputPath);
        });
    });
};
exports.createMeditationTrack = createMeditationTrack;
// --- Пример использования ---
(function () { return __awaiter(void 0, void 0, void 0, function () {
    var bg, clips, output, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                bg = path.resolve(__dirname, '../assets/meditation-1.mp3');
                clips = [
                    { filePath: path.resolve(__dirname, '../assets/bing.mp3'), startTimeMs: 0 },
                    { filePath: path.resolve(__dirname, '../assets/bing.mp3'), startTimeMs: 15000 }, // 15 сек
                    { filePath: path.resolve(__dirname, '../assets/bing.mp3'), startTimeMs: 60000 }, // 1 мин
                ];
                output = path.resolve(__dirname, '../meditation.mp3');
                return [4 /*yield*/, (0, exports.createMeditationTrack)(bg, clips, output)];
            case 1:
                _a.sent();
                return [3 /*break*/, 3];
            case 2:
                error_1 = _a.sent();
                console.error('Сбой программы:', error_1);
                return [3 /*break*/, 3];
            case 3: return [2 /*return*/];
        }
    });
}); })();
