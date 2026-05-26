-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: guia_floripa
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(80) NOT NULL,
  `criado_em` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB AUTO_INCREMENT=93 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES (1,'Terminal','2026-05-21 14:41:01'),(2,'Governo','2026-05-21 14:41:01'),(3,'Saude','2026-05-21 14:41:01'),(4,'Programas Sociais','2026-05-21 14:41:01'),(5,'Seguranca','2026-05-21 14:41:01'),(26,'Transporte','2026-05-21 19:38:33'),(27,'Atendimento','2026-05-21 19:38:33'),(28,'Educação','2026-05-21 19:38:33');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `curtidos`
--

DROP TABLE IF EXISTS `curtidos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `curtidos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `servico_id` int NOT NULL,
  `criado_em` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuario_servico_unico` (`usuario_id`,`servico_id`),
  KEY `fk_curtidos_servico` (`servico_id`),
  CONSTRAINT `fk_curtidos_servico` FOREIGN KEY (`servico_id`) REFERENCES `servicos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_curtidos_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `curtidos`
--

LOCK TABLES `curtidos` WRITE;
/*!40000 ALTER TABLE `curtidos` DISABLE KEYS */;
INSERT INTO `curtidos` VALUES (5,1,14,'2026-05-21 21:40:08'),(6,1,7,'2026-05-21 21:40:23'),(7,1,8,'2026-05-21 21:40:26');
/*!40000 ALTER TABLE `curtidos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recuperacoes_senha`
--

DROP TABLE IF EXISTS `recuperacoes_senha`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recuperacoes_senha` (
  `id` int NOT NULL AUTO_INCREMENT,
  `usuario_id` int NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expira_em` datetime NOT NULL,
  `usado_em` datetime DEFAULT NULL,
  `criado_em` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_hash` (`token_hash`),
  KEY `idx_recuperacoes_senha_usuario` (`usuario_id`),
  KEY `idx_recuperacoes_senha_expira` (`expira_em`),
  CONSTRAINT `fk_recuperacoes_senha_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recuperacoes_senha`
--

LOCK TABLES `recuperacoes_senha` WRITE;
/*!40000 ALTER TABLE `recuperacoes_senha` DISABLE KEYS */;
INSERT INTO `recuperacoes_senha` VALUES (3,1,'882fabd37b20f0bc7fddafe9c51515af2640b8ce826761a7b4c17902ad572dd4','2026-05-21 19:58:59','2026-05-21 19:29:14','2026-05-21 22:28:59'),(4,1,'1ca59c9ad24ed7520f2d119fb0f7ad495d912f7c65800683fd294ffeeebd4311','2026-05-21 19:59:14','2026-05-21 19:32:52','2026-05-21 22:29:14'),(5,1,'882813ec1fbf1e9d393fb8f02f5b9fde92668d3dad9c461a2000f613a1587400','2026-05-21 20:02:53','2026-05-21 19:34:47','2026-05-21 22:32:52'),(6,1,'0fd1155b5f65e32a485f1823115c2669b9b51fc6eb0b58c6ffe94322dccffa12','2026-05-21 20:04:48','2026-05-21 19:35:34','2026-05-21 22:34:47');
/*!40000 ALTER TABLE `recuperacoes_senha` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `servicos`
--

DROP TABLE IF EXISTS `servicos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `servicos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(145) NOT NULL,
  `categoria` varchar(80) NOT NULL,
  `bairro` varchar(100) NOT NULL,
  `endereco` varchar(245) NOT NULL,
  `telefone` varchar(30) DEFAULT NULL,
  `horario_funcionamento` varchar(120) DEFAULT NULL,
  `descricao` text,
  `criado_em` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `servicos`
--

LOCK TABLES `servicos` WRITE;
/*!40000 ALTER TABLE `servicos` DISABLE KEYS */;
INSERT INTO `servicos` VALUES (2,'TICEN','Transporte','Centro','Av. Y',NULL,NULL,NULL,'2026-05-05 13:31:22'),(3,'Pró-Cidadão','Atendimento','Centro','Rua Z',NULL,NULL,NULL,'2026-05-05 13:31:22'),(4,'Biblioteca Pública de SC','Educação','Centro','Rua Tenente Silveira, 343','(48) 3665-6422','Segunda a sexta, horário comercial','Biblioteca pública localizada no Centro de Florianópolis.','2026-05-05 14:07:47'),(5,'UPA Carianos','Saude','Carianos','Carianos principal','89999999999','24h','Unidade de pronto atendimento.','2026-05-21 14:47:39'),(7,'Pró-Cidadão Centro','Atendimento','Centro','Rua Arcipreste Paiva, 60','(48) 3251-6400','08:00 - 17:00','Unidade de atendimento presencial do Pró-Cidadão no Centro.','2026-05-21 19:47:26'),(8,'Pró-Cidadão Canasvieiras','Atendimento','Canasvieiras','Rua José Rosa, 408','(48) 3369-7486 / 3369-2506','10:00 - 16:00','Unidade de atendimento presencial do Pró-Cidadão em Canasvieiras.','2026-05-21 19:47:26'),(9,'Pró-Cidadão Rio Tavares','Atendimento','Rio Tavares','Rodovia SC 405, 1318 A','(48) 3226-0431','10:00 - 16:00','Unidade de atendimento presencial do Pró-Cidadão no Rio Tavares.','2026-05-21 19:47:26'),(10,'Pró-Cidadão Continente','Atendimento','Coloninha','Rua João Evangelista da Costa, 827','(48) 3240-0911','08:00 - 17:30','Unidade de atendimento presencial do Pró-Cidadão no Continente.','2026-05-21 19:47:26'),(11,'Pró-Cidadão Ingleses','Atendimento','Ingleses','Rua Três Marias, S/N','(48) 3269-3048','10:00 - 16:00','Unidade de atendimento presencial do Pró-Cidadão nos Ingleses.','2026-05-21 19:47:26'),(12,'Pró-Cidadão Lagoa da Conceição','Atendimento','Lagoa da Conceição','Rua Crisógono Vieira da Cruz, S/N','(48) 3234-2516','10:00 - 16:00','Unidade de atendimento presencial do Pró-Cidadão na Lagoa da Conceição.','2026-05-21 19:47:26'),(13,'Secretaria Municipal de Transportes e Infraestrutura','Governo','Centro','Av. Prefeito Osmar Cunha, 77','(48) 3113-1656',NULL,'Órgão municipal responsável por obras públicas, trânsito e transporte.','2026-05-21 19:47:26'),(14,'Fundação Municipal do Meio Ambiente - FLORAM','Governo','Estreito','Rua Quatorze de Julho, 375',NULL,NULL,'Órgão municipal responsável pela execução da política ambiental.','2026-05-21 19:47:26');
/*!40000 ALTER TABLE `servicos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(120) NOT NULL,
  `email` varchar(160) NOT NULL,
  `senha` varchar(255) NOT NULL,
  `is_admin` tinyint(1) NOT NULL DEFAULT '0',
  `criado_em` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'João Augusto','joaoaugustocamposfonseca@gmail.com','$2b$12$fyIbCtUxS4u1Z.zKcFUeH.2FE2iZwVnijz1uY.Cc65SwL61/M/sFm',1,'2026-05-21 14:33:56'),(5,'Senai','joao_ac_fonseca@estudante.sesisenai.org.br','$2b$12$dY7xTUwdSZCk9MHhUFF/weT47KjjSVGN4O1M.GjO1/puz7shyPXxK',0,'2026-05-21 22:39:14'),(6,'Guia Floripa','scguiafloripa@gmail.com','$2b$12$sBJQ3qzpibX70oPY3qARFucwqFe89Yf2GiYq7vYUoHg4YD9oP7OCu',1,'2026-05-21 22:41:09');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-21 20:02:02
