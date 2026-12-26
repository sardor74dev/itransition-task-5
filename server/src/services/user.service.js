import prisma from "../utils/prisma.js"

export async function getUsers() {
    return prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            status: true,
            lastLogin: true,
            createdAt: true
        },
        orderBy: {
            lastLogin: {
                sort: 'desc',
                nulls: 'last'
            }
        }
    })
}

export async function blockUsers(ids) {
    return prisma.user.updateMany({
        where: {
            id: {
                in: ids
            },
            status: {
                not: 'BLOCKED'
            }
        },
        data: {
            status: 'BLOCKED'
        }
    })
}

export async function unblockUsers(ids) {
    return prisma.user.updateMany({
        where: {
            id: {
                in: ids
            },
            status: 'BLOCKED'
        },
        data: {
            status: 'ACTIVE'
        }
    })
}

export async function deleteUsers(ids) {
  return prisma.user.deleteMany({
    where: {
      id: {
        in: ids,
      },
    },
  })
}

export async function deleteUnverifiedUsers(ids) {
  return prisma.user.deleteMany({
    where: {
      id: {
        in: ids,
      },
      status: 'UNVERIFIED',
    },
  })
}