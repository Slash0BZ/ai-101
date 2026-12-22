// Lesson 11: print which experts a mixture-of-experts model picks for each token, layer by layer.
// Build against llama.cpp, then: experts model.gguf "text"
#include "llama.h"
#include "ggml-backend.h"
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>

static bool look(ggml_tensor * t, bool ask, void *) {
    if (strncmp(t->name, "ffn_moe_topk", 12)) return false;
    if (ask) return true;
    printf("{\"layer\":%s,\"picks\":[", strrchr(t->name, '-') + 1);
    for (int64_t token = 0; token < t->ne[1]; token++) {
        printf(token ? ",[" : "[");
        for (int64_t k = 0; k < t->ne[0]; k++) {
            int32_t id;
            ggml_backend_tensor_get(t, &id, token * t->nb[1] + k * t->nb[0], sizeof id);
            printf(k ? ",%d" : "%d", id);
        }
        printf("]");
    }
    printf("]}\n");
    return true;
}

int main(int argc, char ** argv) {
    if (argc < 3) return 1;
    llama_log_set([](ggml_log_level, const char *, void *) {}, nullptr);
    llama_backend_init();
    llama_model * model = llama_model_load_from_file(argv[1], llama_model_default_params());
    const llama_vocab * vocab = llama_model_get_vocab(model);
    for (int a = 2; a < argc; a++) {
        auto cp = llama_context_default_params();
        cp.n_ctx = 256;
        cp.n_threads = cp.n_threads_batch = 4;
        cp.cb_eval = look;
        llama_context * ctx = llama_init_from_model(model, cp);
        std::vector<llama_token> ids(256);
        int n = llama_tokenize(vocab, argv[a], strlen(argv[a]), ids.data(), ids.size(), false, false);
        printf("{\"words\":[");
        for (int i = 0; i < n; i++) {
            char piece[64];
            int len = llama_token_to_piece(vocab, ids[i], piece, sizeof piece, 0, true);
            printf(i ? ",\"" : "\"");
            for (int c = 0; c < len; c++) {
                if (piece[c] == '\n') { printf("\\n"); continue; }
                if (piece[c] == '"' || piece[c] == '\\') putchar('\\');
                putchar(piece[c]);
            }
            printf("\"");
        }
        printf("]}\n");
        // One token at a time, because the last layer skips tokens whose output is not needed.
        for (int i = 0; i < n; i++) llama_decode(ctx, llama_batch_get_one(&ids[i], 1));
        llama_free(ctx);
    }
}
