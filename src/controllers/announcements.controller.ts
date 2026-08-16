import type { Request, Response } from "express";
import prisma from "../../prisma/client.ts";

const PER_PAGE = 10;

function buildAnnouncementPayload(announcement: any) {
  return {
    id: announcement.id,
    title: announcement.title,
    description: announcement.description,
    price: announcement.price,
    category: announcement.category,
    createdAt: announcement.createdAt,
    updatedAt: announcement.updatedAt,
    user: announcement.user
      ? {
          id: announcement.user.id,
          username: announcement.user.username,
          email: announcement.user.email,
          name: announcement.user.name,
        }
      : undefined,
  };
}

export async function listAnnouncements(req: Request, res: Response) {
  const query = req.query as {
    search?: string;
    sort?: "newest" | "oldest";
    page?: string;
  };

  const page = Number(query.page ?? 1);
  const search = query.search?.trim();
  const sort = query.sort === "oldest" ? "oldest" : "newest";

  const where = search
    ? {
        title: {
          contains: search,
          mode: "insensitive" as const,
        },
      }
    : {};

  const total = await prisma.announcement.count({ where });

  const announcements = await prisma.announcement.findMany({
    where,
    orderBy: {
      createdAt: sort === "oldest" ? "asc" : "desc",
    },
    skip: (page - 1) * PER_PAGE,
    take: PER_PAGE,
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return res.status(200).json({
    data: announcements.map(buildAnnouncementPayload),
    pagination: {
      total,
      page,
      totalPages: Math.ceil(total / PER_PAGE),
      perPage: PER_PAGE,
    },
  });
}

export async function getAnnouncement(req: Request, res: Response) {
  const { id } = req.params as { id: string };

  const announcement = await prisma.announcement.findUnique({
    where: { id: Number(id) },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
        },
      },
    },
  });

  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }

  return res.status(200).json(buildAnnouncementPayload(announcement));
}

export async function createAnnouncement(req: Request, res: Response) {
  const payload = req.body;

  const announcement = await prisma.announcement.create({
    data: {
      title: payload.title,
      description: payload.description,
      price: payload.price,
      category: payload.category,
      userId: req.user.sub,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return res.status(201).json(buildAnnouncementPayload(announcement));
}

export async function updateAnnouncement(req: Request, res: Response) {
  const { id } = req.params as { id: string };

  const announcement = await prisma.announcement.findUnique({
    where: { id: Number(id) },
  });

  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }

  if (announcement.userId !== req.user.sub) {
    return res.status(403).json({ message: "Access denied" });
  }

  const updated = await prisma.announcement.update({
    where: { id: Number(id) },
    data: req.body,
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return res.status(200).json(buildAnnouncementPayload(updated));
}

export async function deleteAnnouncement(req: Request, res: Response) {
  const { id } = req.params as { id: string };

  const announcement = await prisma.announcement.findUnique({
    where: { id: Number(id) },
  });

  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }

  if (announcement.userId !== req.user.sub) {
    return res.status(403).json({ message: "Access denied" });
  }

  await prisma.announcement.delete({ where: { id: Number(id) } });

  return res.status(204).end();
}
