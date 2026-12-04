package gatling.simulations;

import static io.gatling.javaapi.core.CoreDsl.StringBody;
import static io.gatling.javaapi.core.CoreDsl.exec;
import static io.gatling.javaapi.core.CoreDsl.feed;
import static io.gatling.javaapi.core.CoreDsl.listFeeder;
import static io.gatling.javaapi.core.CoreDsl.rampUsers;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.http.HttpDsl.header;
import static io.gatling.javaapi.http.HttpDsl.headerRegex;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

import io.gatling.javaapi.core.ChainBuilder;
import io.gatling.javaapi.core.FeederBuilder;
import io.gatling.javaapi.core.ScenarioBuilder;
import io.gatling.javaapi.core.Simulation;
import io.gatling.javaapi.http.HttpProtocolBuilder;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Performance test for the Authority entity.
 *
 * @see <a href="https://github.com/jhipster/generator-jhipster/tree/v10.0.0-beta.0/generators/gatling#logging-tips">Logging tips</a>
 */
public class AuthorityGatlingTest extends Simulation {

    String baseURL = Optional.ofNullable(System.getProperty("baseURL")).orElse("http://localhost:8080");

    HttpProtocolBuilder httpConf = http
        .baseUrl(baseURL)
        .inferHtmlResources()
        .acceptHeader("*/*")
        .acceptEncodingHeader("gzip, deflate")
        .acceptLanguageHeader("fr,fr-fr;q=0.8,en-us;q=0.5,en;q=0.3")
        .connectionHeader("keep-alive")
        .userAgentHeader("Mozilla/5.0 (Macintosh; Intel Mac OS X 10.10; rv:33.0) Gecko/20100101 Firefox/33.0")
        .silentResources(); // Silence all resources like CSS or JS so they don't clutter the results

    Map<String, String> headersHttp = Map.of("Accept", "application/json");

    Map<String, String> headersHttpAuthentication = Map.of("Content-Type", "application/json", "Accept", "application/json");

    Map<String, String> headersHttpAuthenticated = Map.of("Accept", "application/json", "Authorization", "${access_token}");

    // The bodies of the authorities the users create, each one with its own id and unique values.
    FeederBuilder<Object> authorityFeeder = listFeeder(
        List.of(
            Map.<String, Object>of("body", "{\"name\":\"3063e3d3-9a3b-4427-a287-3e21eccc8f33\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5db07480-05d0-43e1-8696-e9d08da725cf\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0b54608b-be94-4be2-9100-e5c77189d5e6\"}"),
            Map.<String, Object>of("body", "{\"name\":\"748e8071-b528-4e2c-87f8-2da188cf0368\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b05d9577-e4f8-46a0-bef1-82a550e5963c\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0475abba-d906-46e6-97c1-b50000ccdbfe\"}"),
            Map.<String, Object>of("body", "{\"name\":\"9a1ae256-2c14-4855-8b57-92daa804b627\"}"),
            Map.<String, Object>of("body", "{\"name\":\"86f428f7-c4d3-4e15-acce-657248e076c0\"}"),
            Map.<String, Object>of("body", "{\"name\":\"aa0b91b8-9640-4b4b-bba8-a0cdb9c1e9b4\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1f36e082-a5a3-4f84-a3c1-0393e75c36bc\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1c37f3a7-b8fb-4177-a849-49d5a74bd45b\"}"),
            Map.<String, Object>of("body", "{\"name\":\"055689e2-2b18-4c33-8b80-6ccf6d104643\"}"),
            Map.<String, Object>of("body", "{\"name\":\"efa9476c-5fff-435f-8517-18bbb9706de7\"}"),
            Map.<String, Object>of("body", "{\"name\":\"88f698cc-c1fb-4c0a-9815-402f167ca7e2\"}"),
            Map.<String, Object>of("body", "{\"name\":\"e7b28b6b-684d-4d13-add4-966bd915020d\"}"),
            Map.<String, Object>of("body", "{\"name\":\"cea3901f-ed97-437f-bc4c-ed7707aab3da\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4a1f2ee5-7425-4339-a129-df292ddee2f4\"}"),
            Map.<String, Object>of("body", "{\"name\":\"93d2a907-7ec5-4a97-8427-f853a3d17d4e\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d3b37b11-3040-4b9a-95d9-771a4119e220\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5b336a09-f57e-414a-a474-7ddaf58f0842\"}"),
            Map.<String, Object>of("body", "{\"name\":\"cdb43496-327c-4756-885e-1d87a1eacc3e\"}"),
            Map.<String, Object>of("body", "{\"name\":\"18e880b1-3481-4e16-9cf9-3a1dbace15eb\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d538fb36-4101-44e3-b578-c9517ae794fb\"}"),
            Map.<String, Object>of("body", "{\"name\":\"8241de19-5c9e-4aae-a3b5-78cb12befe19\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ac3a544a-e0d1-4999-a783-ee29a76df838\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ea708a27-ffbf-4653-bae2-40b6de7265cf\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5c127409-2392-4a60-a47e-6df094c87e14\"}"),
            Map.<String, Object>of("body", "{\"name\":\"606ce652-e65f-414a-b91a-4002d63357d4\"}"),
            Map.<String, Object>of("body", "{\"name\":\"190c11b7-8141-4073-a83c-94407831d4da\"}"),
            Map.<String, Object>of("body", "{\"name\":\"c939d1ea-fbda-4e5c-8885-872864164cfa\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4e4f30b4-2e37-4905-8814-96f514969ff2\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b5571df8-d8e5-4689-82de-d037936c1d89\"}"),
            Map.<String, Object>of("body", "{\"name\":\"22b5d640-cf9a-44ad-8781-3a6d72e348b5\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ca985829-15e2-4971-8a74-bad9dc64d18a\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0bf84ad3-dfaa-4b65-b576-d75ac002593f\"}"),
            Map.<String, Object>of("body", "{\"name\":\"83f684ab-102c-45b4-a355-b839c1099667\"}"),
            Map.<String, Object>of("body", "{\"name\":\"02431121-7b91-4620-8708-9606235754f1\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ba9d8ac4-b28b-454d-ac82-72285e047ab2\"}"),
            Map.<String, Object>of("body", "{\"name\":\"83a7021a-490c-45f8-9ba5-6532cda90338\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4a0e475c-9b55-4ae1-a401-da704d7955f5\"}"),
            Map.<String, Object>of("body", "{\"name\":\"7ec3d264-1f2d-4ae7-9174-fc1c54213860\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0a088f6a-c14e-4515-a629-46a7f4107be6\"}"),
            Map.<String, Object>of("body", "{\"name\":\"40901ae7-2409-4823-a800-ff07d4f0850b\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b2b28606-51ad-4907-9e0a-c6813e931878\"}"),
            Map.<String, Object>of("body", "{\"name\":\"dc07b903-7933-4fae-b87c-ee0609fbbf83\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a69de145-11b2-4574-a7ba-466a6b5c4461\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1491c99d-329c-445e-b884-851514e901bb\"}"),
            Map.<String, Object>of("body", "{\"name\":\"c7fe9637-d72e-49c3-b15e-b89585a817b4\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4db4e934-f6bd-4342-bfb7-483c48137e74\"}"),
            Map.<String, Object>of("body", "{\"name\":\"eeb15ccd-6564-4c27-a2a2-e3db5c1ae5d5\"}"),
            Map.<String, Object>of("body", "{\"name\":\"e6e282ab-347d-4744-a7d2-af3dcabd47bc\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ab10dd6d-1186-4f00-a26f-dad1662b40f2\"}"),
            Map.<String, Object>of("body", "{\"name\":\"84150f56-b99d-4000-b2e4-d7ac327fb647\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ee978f68-2297-4d1e-9d5e-fbbd2cb6cf35\"}"),
            Map.<String, Object>of("body", "{\"name\":\"3aef5df3-ef49-4e85-9c7e-36d76f0844ef\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b1bd638f-fe53-4193-a951-40619519c4cc\"}"),
            Map.<String, Object>of("body", "{\"name\":\"533f5aad-510f-42f0-a604-86567c5472c0\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a8af3887-1757-457a-82c3-fc94d70fa782\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4aac6e3e-0b9c-475a-b8cb-1fbdacfe84ae\"}"),
            Map.<String, Object>of("body", "{\"name\":\"8fe0757c-feb2-489b-a373-adb5d24463df\"}"),
            Map.<String, Object>of("body", "{\"name\":\"2f488a20-a4fe-4153-9f98-a97cd169f52e\"}"),
            Map.<String, Object>of("body", "{\"name\":\"7c197747-e9ab-405d-ab18-5f55c5841d58\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5b2da6c3-fc65-4f70-843f-b2e4530e2235\"}"),
            Map.<String, Object>of("body", "{\"name\":\"fb93cf42-6681-4a3c-b373-5d5234476aca\"}"),
            Map.<String, Object>of("body", "{\"name\":\"57c5c932-7fa3-4820-81b1-d6f5636d329b\"}"),
            Map.<String, Object>of("body", "{\"name\":\"03bb781f-5a5b-4788-9e04-7aa2c42845bd\"}"),
            Map.<String, Object>of("body", "{\"name\":\"3490b22e-1004-48e4-93b6-d7b9fc022da9\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1d401f1b-4fc7-4de9-924a-080cb57b4562\"}"),
            Map.<String, Object>of("body", "{\"name\":\"2d7a3bf9-ca88-42f6-9708-1fb1f9d3afa3\"}"),
            Map.<String, Object>of("body", "{\"name\":\"c58565fa-1408-43d2-8768-645ac842e638\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b5204fcd-c7b3-4fa4-b796-50197b983aed\"}"),
            Map.<String, Object>of("body", "{\"name\":\"cfbf18ab-645d-40bb-8815-ab2666979e9e\"}"),
            Map.<String, Object>of("body", "{\"name\":\"78253140-82e0-4a8e-8b69-0b3ba0b726fe\"}"),
            Map.<String, Object>of("body", "{\"name\":\"e321fbb3-168f-4ee7-a01e-3440e208d732\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0d0feb47-046f-462b-8aa8-a15cb3ef7fd2\"}"),
            Map.<String, Object>of("body", "{\"name\":\"edd05612-e893-4e92-bfb6-ad0b33ff4be8\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5b3b59fc-e1a1-4535-afe5-d87783f996af\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4ec12052-c7eb-4659-98d2-ac83e1c855d7\"}"),
            Map.<String, Object>of("body", "{\"name\":\"187feb5d-26b3-404d-a41f-bce1d3698638\"}"),
            Map.<String, Object>of("body", "{\"name\":\"178d3e43-0fe6-40af-a937-606528257e2c\"}"),
            Map.<String, Object>of("body", "{\"name\":\"6ba08e30-2431-4374-8f71-b7cf709b9e67\"}"),
            Map.<String, Object>of("body", "{\"name\":\"35536151-021f-49f7-9155-f8a1946d8cca\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b7a89ba0-1922-49e8-af6c-3dfa229def66\"}"),
            Map.<String, Object>of("body", "{\"name\":\"e064baa8-e550-4fe0-b0f2-75d84c88a588\"}"),
            Map.<String, Object>of("body", "{\"name\":\"2c272022-c7f4-4663-8ea2-29a47bd82053\"}"),
            Map.<String, Object>of("body", "{\"name\":\"58a9799f-c950-49d0-a4b7-caee8a97ce05\"}"),
            Map.<String, Object>of("body", "{\"name\":\"c2974291-e9a7-4fc3-9dde-8ad44470cc66\"}"),
            Map.<String, Object>of("body", "{\"name\":\"af104c94-07dc-4588-b725-b49a27e58025\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b34a7ccf-c948-4bca-810a-dfd1736b169a\"}"),
            Map.<String, Object>of("body", "{\"name\":\"938967a6-85ca-4dc8-baf9-9954b93d0c5a\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5885c3ff-c499-4e17-a41b-1c9639bb2fc3\"}"),
            Map.<String, Object>of("body", "{\"name\":\"6f322132-e77f-42e7-8673-927db28390b6\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5452abb0-d682-4f84-9ee3-45c2a9d60501\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5b7ed04a-9db9-450c-b99f-2a075b7d9c34\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4869e362-855f-44bd-a8a9-01ef47527eac\"}"),
            Map.<String, Object>of("body", "{\"name\":\"50889b54-8194-48bd-b68a-b1090d1d6bda\"}"),
            Map.<String, Object>of("body", "{\"name\":\"61583615-c406-468f-bc1b-ce09912cc23c\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a3753def-4c5d-4e63-b048-e4257d5acbc0\"}"),
            Map.<String, Object>of("body", "{\"name\":\"7b0efb46-4b1c-49dd-9a3d-a2881096989f\"}"),
            Map.<String, Object>of("body", "{\"name\":\"deafb238-3db8-45e2-95e9-0697d3751e6a\"}"),
            Map.<String, Object>of("body", "{\"name\":\"07242026-f1ef-40e4-8a0c-78558575a353\"}"),
            Map.<String, Object>of("body", "{\"name\":\"3b6a2528-9945-41e4-bb22-845da2209d07\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a7062eb4-6a4e-4c15-be18-2a45bfc05c7b\"}"),
            Map.<String, Object>of("body", "{\"name\":\"eddcd6de-41a4-4774-adec-db13ad8f1bc2\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d470f085-9035-412b-8fee-37f8568d1a11\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5d6f517f-19b5-4d97-ae9e-77a219512119\"}"),
            Map.<String, Object>of("body", "{\"name\":\"810be735-0d71-4172-a314-fdbcb4be57d0\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d0c4eb64-85dc-4435-a88b-5102fd6531f7\"}"),
            Map.<String, Object>of("body", "{\"name\":\"415b560c-83f1-448b-918a-b7d9f3d522cc\"}"),
            Map.<String, Object>of("body", "{\"name\":\"9a83d4ed-8a59-4bd4-b06e-fce655fa5f9c\"}"),
            Map.<String, Object>of("body", "{\"name\":\"72aca7c9-dd48-40c7-9b3d-6d533521a22b\"}"),
            Map.<String, Object>of("body", "{\"name\":\"cfe0511b-08b6-4b66-9e18-20289e87f86f\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a787436d-f674-4a51-aca0-31ccbaf04802\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b52d069c-f903-4f35-a7fc-4072901f634c\"}"),
            Map.<String, Object>of("body", "{\"name\":\"998d0d7d-de74-48cb-9630-0cf1cbd3af99\"}"),
            Map.<String, Object>of("body", "{\"name\":\"035a295d-6fb1-4170-b483-84aabbf8d606\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5bebf979-ea58-41c8-9ef3-0fe2d52fe646\"}"),
            Map.<String, Object>of("body", "{\"name\":\"e3be9fe6-7bd9-4835-890a-b06323042371\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ac391a88-e3ba-42f8-9b02-73677b1c813d\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5b497742-7a50-4662-9d0c-8fa202496f2f\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d27a66b0-7595-434f-bb9a-b9ee06bf56b9\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ead38c5b-33ed-4002-9a02-a4dd268e1fb2\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1401e3be-a8da-49f1-ab00-b7e88764de31\"}"),
            Map.<String, Object>of("body", "{\"name\":\"50969409-decd-4b17-8ced-7f671b26e9ed\"}"),
            Map.<String, Object>of("body", "{\"name\":\"8ece19c8-397f-4ecb-a207-baba67dc2c33\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4f81734f-7b28-4f12-b7d3-1838567b7993\"}"),
            Map.<String, Object>of("body", "{\"name\":\"6d15aeac-4270-45e4-87c3-c955f055eff6\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0d05f55c-1bf0-45f5-b8f0-579b5fd95be6\"}"),
            Map.<String, Object>of("body", "{\"name\":\"030c171c-9f49-46e4-be72-3c305e968d00\"}"),
            Map.<String, Object>of("body", "{\"name\":\"6cf45379-9385-498a-85e9-823a1492b954\"}"),
            Map.<String, Object>of("body", "{\"name\":\"34dc2519-790d-4280-8cd6-84a16403cc74\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1cfe0414-140c-4606-87ec-48e87848d7c3\"}"),
            Map.<String, Object>of("body", "{\"name\":\"3ec9969f-784d-4311-a719-c7ffcf9d38d5\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d7c9c5bb-bf3f-4bb5-ac08-02b01d786c0d\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5b0e0316-fe5f-459e-9b69-25612c9c2b14\"}"),
            Map.<String, Object>of("body", "{\"name\":\"fd8e7135-9bc1-433c-807f-8454ce1b0ee4\"}"),
            Map.<String, Object>of("body", "{\"name\":\"62f46cab-bc47-428f-b4d2-e0d0746a9f3d\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a6014420-4b36-4195-ad7e-e01fcb2ff1a6\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d162c192-7ff5-4a36-b2ff-b2178f564448\"}"),
            Map.<String, Object>of("body", "{\"name\":\"19255745-583f-4b4c-a114-09a3fd2bf05a\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4ee6edb7-b730-486d-9ffb-479c4af8fb16\"}"),
            Map.<String, Object>of("body", "{\"name\":\"ed1b34d1-1851-4d20-8920-17dd67005672\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a7ed2709-11f5-4ac0-9940-0ff3ec25142b\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0cdf6998-e173-4199-8c21-c0aaa412b1cd\"}"),
            Map.<String, Object>of("body", "{\"name\":\"7683f697-7bf5-4791-adf5-b7deb88f708e\"}"),
            Map.<String, Object>of("body", "{\"name\":\"6df4dcb4-1a19-4c63-8ea1-bc6e2048a58d\"}"),
            Map.<String, Object>of("body", "{\"name\":\"66519fa3-d4c4-4fb6-8f57-369b49f5207b\"}"),
            Map.<String, Object>of("body", "{\"name\":\"25123b32-be61-4adb-909a-9822fab66b25\"}"),
            Map.<String, Object>of("body", "{\"name\":\"761492b6-25ab-4c79-b3e1-f835152e1aac\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0a83e1fe-18fe-4352-be53-aec83ff0c625\"}"),
            Map.<String, Object>of("body", "{\"name\":\"de72e5a3-e802-4f80-82d9-34a83da2ea83\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1b69fcb2-775e-4594-aed9-b46b9cd2a7df\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1cc402b9-afc5-4820-bdd4-25a6b54bf8fc\"}"),
            Map.<String, Object>of("body", "{\"name\":\"29cd4526-90d1-456e-a281-2876f79c4815\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4a4f632e-d40f-4d8e-818b-3cf59cbaa765\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0bb2d3b8-9762-4ada-864c-6da7672d2872\"}"),
            Map.<String, Object>of("body", "{\"name\":\"6ed45c59-cbd4-48b5-b218-f04462b10a29\"}"),
            Map.<String, Object>of("body", "{\"name\":\"b397a313-f8ff-47a4-a2a6-53af77bbd867\"}"),
            Map.<String, Object>of("body", "{\"name\":\"2352dc0a-dcdd-4d9b-8b67-ffdc99370095\"}"),
            Map.<String, Object>of("body", "{\"name\":\"07c471d3-28b1-4256-bfb4-45e36374bc75\"}"),
            Map.<String, Object>of("body", "{\"name\":\"f5c0fe32-1506-4bb5-885d-e3e0055f3b78\"}"),
            Map.<String, Object>of("body", "{\"name\":\"3acd7ab7-2690-4b99-8f83-308bda3a576a\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5db37d7f-474c-44cc-a64b-e0f21509ccea\"}"),
            Map.<String, Object>of("body", "{\"name\":\"0634cfb5-9f7d-46f1-9033-62a8a6ecfd89\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d5784be2-08ee-4323-ad09-28f79c8f0d78\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5abd2050-cc2e-495d-8a65-26a5d6ac68e6\"}"),
            Map.<String, Object>of("body", "{\"name\":\"f0c13a65-44af-4aa1-b691-1e212f723210\"}"),
            Map.<String, Object>of("body", "{\"name\":\"dced4905-edfe-4e79-977f-d1d97b0b3941\"}"),
            Map.<String, Object>of("body", "{\"name\":\"e5bd6529-3b4f-4ebd-beda-71c17a1b976c\"}"),
            Map.<String, Object>of("body", "{\"name\":\"35eb11ed-df02-4eed-a114-fe394f043a6f\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1b0ae938-2813-483c-9180-8e0247cbb6ee\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a95f2b7d-9c82-4680-8402-0682ead08290\"}"),
            Map.<String, Object>of("body", "{\"name\":\"4d058e7c-6666-4adc-825a-58accf5b2f4d\"}"),
            Map.<String, Object>of("body", "{\"name\":\"5f8aea86-8722-4b2f-b076-b33305c26f5c\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d5800d34-bcbb-459c-9975-3f91d11dc2f5\"}"),
            Map.<String, Object>of("body", "{\"name\":\"92423f54-bd33-4898-805c-280ab49a1e04\"}"),
            Map.<String, Object>of("body", "{\"name\":\"c42840ec-2e09-4c5e-85d2-435b0e3e68ee\"}"),
            Map.<String, Object>of("body", "{\"name\":\"819accb1-389c-4de7-8ac6-9fb39301b107\"}"),
            Map.<String, Object>of("body", "{\"name\":\"41fc7072-38fc-4691-a98b-8ae9c1919574\"}"),
            Map.<String, Object>of("body", "{\"name\":\"c7777f81-8f17-489f-bc14-6e25a51de885\"}"),
            Map.<String, Object>of("body", "{\"name\":\"2f4060af-5c00-4027-bb57-0a55d50aad9a\"}"),
            Map.<String, Object>of("body", "{\"name\":\"9cdeff51-40fe-49e4-9f7b-46b70239697e\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d2347286-7442-45d4-a408-d06fd3e8bf1e\"}"),
            Map.<String, Object>of("body", "{\"name\":\"77e64f36-f1f0-4b21-8935-012554378492\"}"),
            Map.<String, Object>of("body", "{\"name\":\"814e7ee2-e65d-4392-893b-b6e8cd759a54\"}"),
            Map.<String, Object>of("body", "{\"name\":\"38be4d1f-3709-4242-a570-e08742ec0cfd\"}"),
            Map.<String, Object>of("body", "{\"name\":\"bf79d6c9-fb03-43a8-be3a-d6f21423a3e5\"}"),
            Map.<String, Object>of("body", "{\"name\":\"c11ebbfd-c416-4242-9e07-3be9d6a96867\"}"),
            Map.<String, Object>of("body", "{\"name\":\"3c5077d0-4518-4212-b44d-d92b06819141\"}"),
            Map.<String, Object>of("body", "{\"name\":\"50d3253b-743c-4494-9f09-6dd54d956d10\"}"),
            Map.<String, Object>of("body", "{\"name\":\"bdadf4c2-2b72-4bbe-94cd-bd86185aa7a8\"}"),
            Map.<String, Object>of("body", "{\"name\":\"8ac4e2a6-1a2f-4d52-94b9-189fa2d549b3\"}"),
            Map.<String, Object>of("body", "{\"name\":\"462d9e5c-4e53-40fc-984a-4851810e3e31\"}"),
            Map.<String, Object>of("body", "{\"name\":\"df107788-8e55-4b5b-8a3c-c69d4d8d6535\"}"),
            Map.<String, Object>of("body", "{\"name\":\"d6b08b63-75e1-4824-b47b-a7a612b0edb9\"}"),
            Map.<String, Object>of("body", "{\"name\":\"41db3d16-806d-4d3c-94ab-de39970bda08\"}"),
            Map.<String, Object>of("body", "{\"name\":\"c547fc90-a6b1-407c-9057-66f7509a0c13\"}"),
            Map.<String, Object>of("body", "{\"name\":\"a8a6b65b-9031-4dff-b3fe-0b7898a541fa\"}"),
            Map.<String, Object>of("body", "{\"name\":\"cc7db407-ee06-4721-b00a-d9987945ddd1\"}"),
            Map.<String, Object>of("body", "{\"name\":\"1a33b464-d6e7-4252-b6aa-24c2a56b2e63\"}")
        )
    ).circular();

    ChainBuilder scn = exec(http("First unauthenticated request").get("/api/account").headers(headersHttp).check(status().is(401)))
        .exitHereIfFailed()
        .pause(10)
        .exec(
            http("Authentication")
                .post("/api/authenticate")
                .headers(headersHttpAuthentication)
                .body(StringBody("{\"username\":\"admin\", \"password\":\"admin\"}"))
                .asJson()
                .check(header("Authorization").saveAs("access_token"))
        )
        .exitHereIfFailed()
        .pause(2)
        .exec(http("Authenticated request").get("/api/account").headers(headersHttpAuthenticated).check(status().is(200)))
        .pause(10)
        .repeat(2)
        .on(
            feed(authorityFeeder)
                .exec(http("Get all authorities").get("/api/authorities").headers(headersHttpAuthenticated).check(status().is(200)))
                .pause(Duration.ofSeconds(10), Duration.ofSeconds(20))
                .exec(
                    http("Create new authority")
                        .post("/api/authorities")
                        .headers(headersHttpAuthenticated)
                        .body(StringBody("#{body}"))
                        .asJson()
                        .check(status().is(201))
                        .check(headerRegex("Location", "(.*)").saveAs("new_authority_url"))
                )
                .exitHereIfFailed()
                .pause(10)
                .repeat(5)
                .on(exec(http("Get created authority").get("${new_authority_url}").headers(headersHttpAuthenticated)).pause(10))
                .exec(http("Delete created authority").delete("${new_authority_url}").headers(headersHttpAuthenticated))
                .pause(10)
        );

    ScenarioBuilder users = scenario("Test the Authority entity").exec(scn);

    {
        setUp(
            users.injectOpen(rampUsers(Integer.getInteger("users", 100)).during(Duration.ofMinutes(Integer.getInteger("ramp", 1))))
        ).protocols(httpConf);
    }
}
