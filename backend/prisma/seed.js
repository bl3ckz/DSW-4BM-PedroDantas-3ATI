import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";
const email = process.env.ADMIN_EMAIL, pass = process.env.ADMIN_PASSWORD;
if (!email || !pass) throw new Error("Defina ADMIN_EMAIL e ADMIN_PASSWORD no .env");
await prisma.user.upsert({ where: { email }, update: { role: "ADMIN" }, create: { name: "Administrador", email, password: await bcrypt.hash(pass, 10), role: "ADMIN" } });
console.log("Admin criado/atualizado:", email);

const starterBooks = [
	{
		title: "Dom Casmurro",
		author: "Machado de Assis",
		publisher: "Obra em domínio público",
		publicationYear: 1899,
		category: "Literatura brasileira",
		description: "Romance clássico narrado por Bento Santiago, conhecido como Bentinho.",
		codes: ["BIB-CLAS-0001", "BIB-CLAS-0002"],
	},
	{
		title: "Memórias Póstumas de Brás Cubas",
		author: "Machado de Assis",
		publisher: "Obra em domínio público",
		publicationYear: 1881,
		category: "Literatura brasileira",
		description: "Romance narrado por um autor que conta sua história depois da morte.",
		codes: ["BIB-CLAS-0003", "BIB-CLAS-0004"],
	},
	{
		title: "O Alienista",
		author: "Machado de Assis",
		publisher: "Obra em domínio público",
		publicationYear: 1882,
		category: "Literatura brasileira",
		description: "Novela satírica sobre ciência, poder e os limites entre razão e loucura.",
		codes: ["BIB-CLAS-0005", "BIB-CLAS-0006"],
	},
	{
		title: "A Moreninha",
		author: "Joaquim Manuel de Macedo",
		publisher: "Obra em domínio público",
		publicationYear: 1844,
		category: "Romance brasileiro",
		description: "Romance brasileiro do século XIX sobre um reencontro e uma promessa de infância.",
		codes: ["BIB-CLAS-0007", "BIB-CLAS-0008"],
	},
];

for (const { codes, ...bookData } of starterBooks) {
	let book = await prisma.book.findFirst({ where: { title: bookData.title, author: bookData.author } });
	if (!book) book = await prisma.book.create({ data: bookData });

	for (const inventoryCode of codes) {
		await prisma.bookCopy.upsert({
			where: { inventoryCode },
			update: { bookId: book.id },
			create: { bookId: book.id, inventoryCode },
		});
	}
}
console.log(`${starterBooks.length} livros clássicos e seus exemplares conferidos.`);

await prisma.$disconnect();
