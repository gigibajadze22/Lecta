import { PrismaClient } from '@prisma/client';
import Groq from "groq-sdk";

const prisma = new PrismaClient();

// --- ფოლდერების და ნოუთების ფუნქციები (უცვლელია) ---
export const createFolder = async (req, res, next) => {
    try {
        const { name } = req.body;
        const folder = await prisma.folder.create({ data: { name: name.trim(), userId: req.user.id } });
        res.status(201).json({ status: 'success', data: folder });
    } catch (error) { next(error); }
};

export const updateFolder = async (req, res, next) => {
    try {
        const { folderId } = req.params;
        const { name } = req.body;
        const updated = await prisma.folder.update({ where: { id: folderId }, data: { name: name.trim() } });
        res.status(200).json({ status: 'success', data: updated });
    } catch (error) { next(error); }
};

export const deleteFolder = async (req, res, next) => {
    try {
        const { folderId } = req.params;
        await prisma.note.deleteMany({ where: { folderId } });
        await prisma.folder.delete({ where: { id: folderId } });
        res.status(200).json({ status: 'success' });
    } catch (error) { next(error); }
};

export const getUserContent = async (req, res, next) => {
    try {
        const folders = await prisma.folder.findMany({
            where: { userId: req.user.id },
            include: { notes: { orderBy: { createdAt: 'desc' } } },
            orderBy: { createdAt: 'desc' }
        });
        res.status(200).json({ status: 'success', data: folders });
    } catch (error) { next(error); }
};

export const createNote = async (req, res, next) => {
    try {
        const { title, content, folderId } = req.body;
        const note = await prisma.note.create({ data: { title: title.trim(), content, folderId, userId: req.user.id } });
        res.status(201).json({ status: 'success', data: note });
    } catch (error) { next(error); }
};

export const updateNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;
        const updated = await prisma.note.update({ where: { id }, data: { title: title.trim(), content } });
        res.status(200).json({ status: 'success', data: updated });
    } catch (error) { next(error); }
};

export const deleteNote = async (req, res, next) => {
    try {
        await prisma.note.delete({ where: { id: req.params.id } });
        res.status(200).json({ status: 'success' });
    } catch (error) { next(error); }
};

// --- AI მართვა (Groq Llama 3-ით) ---
export const processAiRequest = async (req, res, next) => {
    const { noteIds, actionType, folderId } = req.body;
    const userId = req.user.id;
    
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    try {
        if (!noteIds || noteIds.length === 0) return res.status(400).json({ message: "აირჩიეთ ნოუთები" });

        const selectedNotes = await prisma.note.findMany({ where: { id: { in: noteIds }, userId } });
        if (selectedNotes.length === 0) return res.status(404).json({ message: "ნოუთები ვერ მოიძებნა" });

        const combinedContent = selectedNotes.map(n => n.content).join("\n\n");
        
        let prompt = "";
        let newTitle = "";

        if (actionType === 'format') {
            newTitle = `Format: ${selectedNotes[0].title.substring(0, 15)}...`;
            prompt = `You are a professional editor. Your goal is to rewrite the provided text for maximum readability and accuracy.

STRICT FORMATTING RULES:
1. SILENT FACT-CHECKING: If you find factual errors (like incorrect dates or battle names), correct them SILENTLY. Do not explain the correction, do not mention the error, and do not use phrases like "The correct date is..." or "Actually...". Just write the correct information as if it were part of the original text.
2. NO SPECIAL CHARACTERS: Do not use asterisks (*), underscores (_), or hashtags (#) anywhere in the output.
3. STRUCTURE: Break the text into logical paragraphs with double spacing. Use simple dots (•) for lists if needed.
4. LANGUAGE: Respond strictly in the same language as the input text.
5. NO INTRODUCTIONS: Do not provide any introductory or concluding remarks. Provide ONLY the final, polished text.

Text for revision: \n\n${combinedContent}`;

        } else if (actionType === 'quiz') {
            newTitle = `Quiz: ${selectedNotes[0].title.substring(0, 15)}...`;
            prompt = `Create an educational quiz based on the text.

STRICT FORMATTING RULES:
1. SILENT ACCURACY: Use correct facts in the questions and answers, even if the source text has errors. Do not mention that you corrected anything.
2. NO SPECIAL CHARACTERS: Do not use (*), (_), or (#).
3. STRUCTURE: 
   - Write the question clearly.
   - Use simple letters (a, b, c) for options.
   - Separate questions with double line breaks.
4. ANSWERS: Provide only the correct answer list at the very end.
5. LANGUAGE: Respond strictly in the same language as the input text.
6. NO INTRODUCTIONS: Provide ONLY the quiz.

Text: \n\n${combinedContent}`;
        }

        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "llama-3.3-70b-versatile",
        });

        const aiResponse = chatCompletion.choices[0]?.message?.content;

        if (!aiResponse) throw new Error("AI response is empty");

        const targetFolderId = folderId || selectedNotes[0].folderId;

        const newNote = await prisma.note.create({
            data: {
                title: newTitle,
                content: aiResponse,
                folderId: targetFolderId,
                userId: userId
            }
        });

        res.status(201).json({ success: true, data: newNote });

    } catch (error) {
        console.error("!!! GROQ AI ERROR !!!", error);
        res.status(500).json({ message: "AI სერვისი ამჟამად მიუწვდომელია" });
    }
};