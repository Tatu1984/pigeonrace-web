import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteFromR2 } from "@/lib/r2";

// Self-service account deletion (App Store 5.1.1(v)). Anonymises instead of
// deleting rows: payments, bets and race results keep their FKs, as the
// privacy policy promises. Sessions and logins are removed, so sign-in stops.
export async function DELETE(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { id } = session.user;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }
  // ponytail: superadmin must be removed by another superadmin, so the
  // portal can't be left without one.
  if (user.role === "SUPERADMIN") {
    return NextResponse.json(
      { message: "Superadmin accounts cannot be self-deleted" },
      { status: 403 }
    );
  }

  if (user.imageKey) await deleteFromR2(user.imageKey).catch(() => {});

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId: id } }),
    prisma.account.deleteMany({ where: { userId: id } }),
    prisma.pushDevice.deleteMany({ where: { userId: id } }),
    prisma.notification.deleteMany({ where: { userId: id } }),
    prisma.userPermission.deleteMany({ where: { userId: id } }),
    prisma.organizerData.deleteMany({ where: { userId: id } }),
    prisma.breeder.updateMany({
      where: { userId: id },
      data: {
        firstName: "Deleted",
        lastName: "User",
        email: null,
        email2: null,
        phone: null,
        cell: null,
        fax: null,
        sms: null,
        address1: null,
        city1: null,
        state1: null,
        zip1: null,
        address2: null,
        city2: null,
        state2: null,
        zip2: null,
        country: null,
        country2: null,
        webAddress: null,
        ssn: null,
        taxNumber: null,
        loginName: null,
        loginPassword: null,
        note: null,
      },
    }),
    prisma.user.update({
      where: { id },
      data: {
        name: "Deleted",
        lastName: "User",
        email: `deleted-${id}@deleted.invalid`,
        emailVerified: false,
        image: null,
        imageKey: null,
        username: null,
        displayUsername: null,
        country: null,
        state: null,
        city: null,
        address: null,
        postalCode: null,
        phoneNumber: null,
        webAddress: null,
        ssn: null,
        ssnDocKey: null,
        taxDocKey: null,
        taxNumber: null,
        loftName: null,
        legalName: null,
        note: null,
        status: "INACTIVE",
        statusDate: new Date(),
      },
    }),
  ]);

  return NextResponse.json({ success: true });
}
