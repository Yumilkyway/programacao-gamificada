-- CreateTable
CREATE TABLE "Usuario" (
    "usuarioID" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "xpTotal" INTEGER NOT NULL DEFAULT 0,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "aceiteTermos" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("usuarioID")
);

-- CreateTable
CREATE TABLE "Trilha" (
    "trilhaID" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "ordem" INTEGER NOT NULL,

    CONSTRAINT "Trilha_pkey" PRIMARY KEY ("trilhaID")
);

-- CreateTable
CREATE TABLE "ConteudoTeorico" (
    "conteudoTeoricoID" SERIAL NOT NULL,
    "trilhaID" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,

    CONSTRAINT "ConteudoTeorico_pkey" PRIMARY KEY ("conteudoTeoricoID")
);

-- CreateTable
CREATE TABLE "Missao" (
    "missaoID" SERIAL NOT NULL,
    "trilhaID" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "aproveitamentoMin" INTEGER NOT NULL DEFAULT 70,

    CONSTRAINT "Missao_pkey" PRIMARY KEY ("missaoID")
);

-- CreateTable
CREATE TABLE "MissaoPreRequisito" (
    "missaoID" INTEGER NOT NULL,
    "prerequisitoID" INTEGER NOT NULL,

    CONSTRAINT "MissaoPreRequisito_pkey" PRIMARY KEY ("missaoID","prerequisitoID")
);

-- CreateTable
CREATE TABLE "Exercicio" (
    "exercicioID" SERIAL NOT NULL,
    "missaoID" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "enunciado" TEXT NOT NULL,
    "dificuldade" TEXT NOT NULL,
    "xpRecompensa" INTEGER NOT NULL,
    "ordem" INTEGER NOT NULL,

    CONSTRAINT "Exercicio_pkey" PRIMARY KEY ("exercicioID")
);

-- CreateTable
CREATE TABLE "CasoTeste" (
    "casoTesteID" SERIAL NOT NULL,
    "exercicioID" INTEGER NOT NULL,
    "entrada" TEXT NOT NULL,
    "saidaEsperada" TEXT NOT NULL,
    "oculto" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "CasoTeste_pkey" PRIMARY KEY ("casoTesteID")
);

-- CreateTable
CREATE TABLE "Submissao" (
    "submissaoID" SERIAL NOT NULL,
    "exercicioID" INTEGER NOT NULL,
    "usuarioID" INTEGER NOT NULL,
    "codigo" TEXT NOT NULL,
    "resultado" TEXT NOT NULL,
    "casosAprovados" INTEGER NOT NULL DEFAULT 0,
    "totalCasos" INTEGER NOT NULL DEFAULT 0,
    "dataEnvio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Submissao_pkey" PRIMARY KEY ("submissaoID")
);

-- CreateTable
CREATE TABLE "ExercicioConcluido" (
    "usuarioID" INTEGER NOT NULL,
    "exercicioID" INTEGER NOT NULL,
    "xpGanho" INTEGER NOT NULL,
    "dataConclusao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExercicioConcluido_pkey" PRIMARY KEY ("usuarioID","exercicioID")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- AddForeignKey
ALTER TABLE "ConteudoTeorico" ADD CONSTRAINT "ConteudoTeorico_trilhaID_fkey" FOREIGN KEY ("trilhaID") REFERENCES "Trilha"("trilhaID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Missao" ADD CONSTRAINT "Missao_trilhaID_fkey" FOREIGN KEY ("trilhaID") REFERENCES "Trilha"("trilhaID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissaoPreRequisito" ADD CONSTRAINT "MissaoPreRequisito_missaoID_fkey" FOREIGN KEY ("missaoID") REFERENCES "Missao"("missaoID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissaoPreRequisito" ADD CONSTRAINT "MissaoPreRequisito_prerequisitoID_fkey" FOREIGN KEY ("prerequisitoID") REFERENCES "Missao"("missaoID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exercicio" ADD CONSTRAINT "Exercicio_missaoID_fkey" FOREIGN KEY ("missaoID") REFERENCES "Missao"("missaoID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CasoTeste" ADD CONSTRAINT "CasoTeste_exercicioID_fkey" FOREIGN KEY ("exercicioID") REFERENCES "Exercicio"("exercicioID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submissao" ADD CONSTRAINT "Submissao_exercicioID_fkey" FOREIGN KEY ("exercicioID") REFERENCES "Exercicio"("exercicioID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submissao" ADD CONSTRAINT "Submissao_usuarioID_fkey" FOREIGN KEY ("usuarioID") REFERENCES "Usuario"("usuarioID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExercicioConcluido" ADD CONSTRAINT "ExercicioConcluido_usuarioID_fkey" FOREIGN KEY ("usuarioID") REFERENCES "Usuario"("usuarioID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExercicioConcluido" ADD CONSTRAINT "ExercicioConcluido_exercicioID_fkey" FOREIGN KEY ("exercicioID") REFERENCES "Exercicio"("exercicioID") ON DELETE RESTRICT ON UPDATE CASCADE;

