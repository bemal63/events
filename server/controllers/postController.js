import { prisma } from "../prisma/client.js";

const postInclude = {
  user: {
    select: {
      id: true,
      username: true,
      avatarUrl: true,
    },
  },
};

export const getAll = async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      include: postInclude,
      orderBy: { createdAt: "desc" },
    });
    res.json(posts);
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: "Не удалось получить статьи" });
  }
};

export const getOne = async (req, res) => {
  try {
    const post = await prisma.post.update({
      where: { id: req.params.id },
      data: {
        viewsCount: {
          increment: 1,
        },
      },
      include: postInclude,
    });

    if (!post) {
      return res.status(404).json({ message: "Статья не найдена" });
    }
    res.json(post);
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Статья не найдена" });
    }
    console.log(err);
    res.status(400).json({ message: "Не удалось получить статью" });
  }
};

export const create = async (req, res) => {
  try {
    const post = await prisma.post.create({
      data: {
        title: req.body.title,
        text: req.body.text,
        tags: req.body.tags || [],
        imageUrl: req.body.imageUrl,
        userId: req.userId,
      },
      include: postInclude,
    });
    res.status(201).json(post);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Не удалось создать статью" });
  }
};

export const remove = async (req, res) => {
  try {
    await prisma.post.delete({
      where: {
        id_userId: {
          id: req.params.id,
          userId: req.userId,
        },
      },
    });
    res.json({ message: "Статья удалена" });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Статья не найдена" });
    }
    console.log(err);
    res.status(500).json({ message: "Не удалось удалить статью" });
  }
};

export const update = async (req, res) => {
  try {
    const post = await prisma.post.update({
      where: {
        id_userId: {
          id: req.params.id,
          userId: req.userId,
        },
      },
      data: {
        title: req.body.title,
        text: req.body.text,
        tags: req.body.tags,
        imageUrl: req.body.imageUrl,
      },
      include: postInclude,
    });
    res.json(post);
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Статья не найдена" });
    }
    console.log(err);
    res.status(500).json({ message: "Не удалось обновить статью" });
  }
};
