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

const eventFieldSelection = {
  eventStartsAt: true,
  eventLocation: true,
  eventParticipationUrl: true,
};

const readEventFields = (body) => Object.fromEntries(
  Object.keys(eventFieldSelection)
    .filter(field => body[field] !== undefined)
    .map(field => [field, body[field]])
);

const hasValidEventFields = ({ eventStartsAt, eventLocation, eventParticipationUrl }) => (
  Boolean(eventStartsAt && eventLocation)
  || (!eventStartsAt && !eventLocation && !eventParticipationUrl)
);

const incompleteEventMessage = "Укажите дату, время и место мероприятия.";

export const getAll = async (req, res) => {
  try {
    const upcomingOnly = req.query.upcoming === "true";
    const posts = await prisma.post.findMany({
      include: postInclude,
      where: upcomingOnly ? { eventStartsAt: { gte: new Date() } } : undefined,
      orderBy: upcomingOnly ? [{ eventStartsAt: "asc" }, { id: "asc" }] : { createdAt: "desc" },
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
  const event = readEventFields(req.body);
  if (!hasValidEventFields(event)) {
    return res.status(400).json({ message: incompleteEventMessage });
  }

  try {
    const post = await prisma.post.create({
      data: {
        title: req.body.title,
        text: req.body.text,
        tags: req.body.tags || [],
        imageUrl: req.body.imageUrl,
        userId: req.userId,
        ...event,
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
  const ownership = { id_userId: { id: req.params.id, userId: req.userId } };
  const eventChanges = readEventFields(req.body);
  let previousEvent;

  try {
    if (Object.keys(eventChanges).length > 0) {
      previousEvent = await prisma.post.findUnique({
        where: ownership,
        select: eventFieldSelection,
      });
      if (!previousEvent) {
        return res.status(404).json({ message: "Статья не найдена" });
      }
      if (!hasValidEventFields({ ...previousEvent, ...eventChanges })) {
        return res.status(400).json({ message: incompleteEventMessage });
      }
    }

    const post = await prisma.post.update({
      // Update only if the event still matches the values used to validate the patch.
      where: { ...ownership, ...previousEvent },
      data: {
        title: req.body.title,
        text: req.body.text,
        tags: req.body.tags,
        imageUrl: req.body.imageUrl,
        ...eventChanges,
      },
      include: postInclude,
    });
    res.json(post);
  } catch (err) {
    if (err.code === "P2025") {
      if (previousEvent) {
        return res.status(409).json({ message: "Публикация изменилась. Обновите страницу и попробуйте снова." });
      }
      return res.status(404).json({ message: "Статья не найдена" });
    }
    console.log(err);
    res.status(500).json({ message: "Не удалось обновить статью" });
  }
};
