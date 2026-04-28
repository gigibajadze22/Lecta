import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// --- ფოლდერების მართვა ---
export const createFolder = async (req, res, next) => {
    try {
        const { name } = req.body;
        const folder = await prisma.folder.create({
            data: { name: name.trim(), userId: req.user.id }
        });
        res.status(201).json({ status: 'success', data: folder });
    } catch (error) { next(error); }
};

export const updateFolder = async (req, res, next) => {
    try {
        const { folderId } = req.params;
        const { name } = req.body;
        const updated = await prisma.folder.update({
            where: { id: folderId },
            data: { name: name.trim() }
        });
        res.status(200).json({ status: 'success', data: updated });
    } catch (error) { next(error); }
};

export const deleteFolder = async (req, res, next) => {
    try {
        const { folderId } = req.params;
        // ჯერ იშლება ნოუთები, მერე ფოლდერი
        await prisma.note.deleteMany({ where: { folderId } });
        await prisma.folder.delete({ where: { id: folderId } });
        res.status(200).json({ status: 'success', message: 'წაიშალა' });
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

// --- ნოუთების მართვა ---
export const createNote = async (req, res, next) => {
    try {
        const { title, content, folderId } = req.body;
        const note = await prisma.note.create({
            data: { title: title.trim(), content, folderId, userId: req.user.id }
        });
        res.status(201).json({ status: 'success', data: note });
    } catch (error) { next(error); }
};

export const updateNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;
        const updated = await prisma.note.update({
            where: { id },
            data: { title: title.trim(), content }
        });
        res.status(200).json({ status: 'success', data: updated });
    } catch (error) { next(error); }
};

export const deleteNote = async (req, res, next) => {
    try {
        await prisma.note.delete({ where: { id: req.params.id } });
        res.status(200).json({ status: 'success' });
    } catch (error) { next(error); }
};